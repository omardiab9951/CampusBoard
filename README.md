# CampusBoard — Course Notice Board

A web-based application for managing and displaying course announcements and notices. The application uses **Flask** for the backend and **PostgreSQL** as its database.

## Application Development

For the Ubuntu deployment, see [Stage 1 – VM Engineering](#stage-1--vm-engineering).

### Technologies Used

- Python
- Flask
- PostgreSQL 16
- Psycopg 3
- HTML
- CSS
- JavaScript

### Project Requirements

Before running the application, make sure you have:

- Python 3.10 or later
- PostgreSQL 16 or a compatible PostgreSQL server
- pip (Python package manager)

**Important:** PostgreSQL is required for the application to work. However, it does not have to be installed directly on your Windows computer. The application only needs access to a running PostgreSQL database.

---

### Database Setup – Important Note

The database setup depends on where you are running the application.

#### 1. Local Development on Windows

The following steps are intended for developers who want to run the application directly on their Windows computers.

**Step 1: Install PostgreSQL**

Install PostgreSQL on your Windows machine if it is not already installed.

**Step 2: Create the Database**

Open PostgreSQL using pgAdmin or the SQL Shell (psql), then execute:

```sql
CREATE DATABASE course_notice_board;
```

**Step 3: Configure the Database Connection**

Open PowerShell in the project directory and set the database connection string:

```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/course_notice_board"
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.



#### 2. Running the Application on a Virtual Machine (VM)

If the application is running on a Virtual Machine, you do **not** need to install PostgreSQL on your Windows host machine.



**Important:** PostgreSQL is still required, but it does not have to be installed on the Windows host machine. The application only needs a valid connection to a PostgreSQL database.

---

### Installation and Running

#### Step 1: Clone or Download the Project

Download the project and open its directory in Visual Studio Code.

#### Step 2: Create a Virtual Environment

On Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1

```


#### Step 3: Install Dependencies

Run:

```bash
pip install -r requirements.txt
```

#### Step 4: Configure the Database Connection

Set the `DATABASE_URL` environment variable according to your PostgreSQL server.

Windows PowerShell:

```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/course_notice_board"
```

Make sure to replace the username, password, host, port, and database name with your actual PostgreSQL connection details.

#### Step 5: Run the Application

Start the application:

```bash
python run.py
```

The application should now be running.

Open the local address displayed in the terminal in your web browser.

---

### Database Initialization

The application uses PostgreSQL for storing its data.

The required database table is created automatically by the application during initialization, provided that:

- The PostgreSQL server is running.
- The target database already exists.
- The configured database credentials are valid.
- The application can connect to the database.

You must create the PostgreSQL database before starting the application when running on Windows.

---



## Repository Structure

```text
CampusBoard/
│
├── app/                    # Main application package
│   ├── __init__.py         # Flask application initialization
│   ├── database.py         # Database configuration and models
│   ├── routes.py           # Application routes
│   │
│   ├── static/             # Static assets
│   │   ├── css/
│   │   │   └── style.css   # Stylesheets
│   │   └── js/
│   │       └── app.js      # Client-side JavaScript
│   │
│   └── templates/          # HTML templates
│       └── index.html
│
├── VM_Engineering/         # VM deployment files
│   ├── noticeboard.service
│   ├── noticeboard@.service
│   ├── nginx_single.conf
│   ├── nginx_scaled.conf
│   └── course_notice_board.sql
├── .env.example            # Environment variables template
├── .gitignore              # Git ignored files
├── README.md               # Application and VM deployment guide
├── requirements.txt        # Python dependencies
└── run.py                  # Application entry point
```

---

## Stage 1 – VM Engineering

CET322 Introduction to Cloud Computing | Track B: Education

This guide records how we deployed the Course Notice Board on Ubuntu. The application lets instructors publish course announcements and students read them. Stage 1 runs the Flask application and PostgreSQL on the same virtual machine, with Nginx providing access from the Windows host.

### 1. Environment

| Item | Tested setup |
|---|---|
| Hypervisor | VMware Workstation |
| VM | CloudProject |
| OS | Ubuntu 26.04.1 LTS |
| Resources | 2 processors, 8 GB RAM, 60 GB virtual disk |
| Network | NAT; observed IP 192.168.8.142 (dynamic) |
| Application | Flask 3.1.3, Gunicorn 23.0.0, Psycopg 3.3.9 |
| Database | PostgreSQL 18.6 |
| Web server | Nginx 1.28.3 |

The course brief specifies VirtualBox. Our implementation uses VMware Workstation instead; confirm acceptance with the teaching assistant. A second VM is not required when the database runs on the same VM.

```text
Windows browser -> Nginx :80 -> Gunicorn/Flask 127.0.0.1:8000
                                     |
                                     v
                             PostgreSQL 127.0.0.1:5432
```

### 2. Files

This root README is the single guide for both application development and VM deployment. The `VM_Engineering/` folder contains configuration files only (and an optional synthetic database dump); it does not need a separate README. The application source is kept at the repository root. On the tested Ubuntu VM, the application was copied to `~/project` and the exported handover files were saved in `~/VM_Handover`. These local paths are retained in the commands below.

Do not share `.env`, `venv/`, passwords, private keys or `__pycache__/`.

### 3. Set up Ubuntu

Create an Ubuntu VM with the resources above, install the operating system and use NAT networking. Run the following inside Ubuntu (commands are a repeatable setup, not an exact shell history):

```bash
sudo apt update
sudo apt install -y python3 python3-pip python3-venv postgresql postgresql-client nginx openssh-server git curl unzip
sudo systemctl enable --now postgresql nginx ssh
ip -br addr
pg_lsclusters
curl -I http://localhost
```

SSH is useful for transferring files, but it is not required for the application itself. Check that Nginx returns HTTP 200 and the PostgreSQL cluster is online. On the host, open the guest IP in a browser. If host-to-guest access differs on another hypervisor, configure the appropriate networking or port forwarding.

### 4. Transfer and prepare the application

From Windows PowerShell, using your own Ubuntu username and guest IP (the following values were used in our VM):

```powershell
scp -r "D:\project cloud\project" aya@192.168.8.142:/home/aya/
```

Inside Ubuntu:

```bash
cd ~/project
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip check
```

The requirements file installs Flask, Psycopg and Gunicorn on Linux. The virtual environment keeps these packages separate from the system Python.

### 5. Create the database

```bash
sudo -u postgres psql
```

Inside psql (fresh installation only):

```sql
CREATE USER noticeuser;
\password noticeuser
CREATE DATABASE course_notice_board OWNER noticeuser;
\q
```

Choose a new strong password when prompted. Test the connection:

```bash
psql -h 127.0.0.1 -p 5432 -U noticeuser -d course_notice_board -W
```

```sql
SELECT current_database(), current_user;
\q
```

Create the application configuration:

```bash
cd ~/project
cp .env.example .env
chmod 600 .env
nano .env
```

Replace its content with the following example, replacing the placeholder with the database password (URL-encode special characters in the password):

```dotenv
DATABASE_URL=postgresql://noticeuser:YOUR_PASSWORD@127.0.0.1:5432/course_notice_board
```

Load it for manual testing:

```bash
set -a
source .env
set +a
```

The application calls `init_db()` during startup, which creates the `announcements` table if it does not exist. No separate manual table creation is needed. If restoring the provided SQL backup instead, do so into an empty database **before** first starting the app:

```bash
psql -h 127.0.0.1 -U noticeuser -d course_notice_board -W -v ON_ERROR_STOP=1 -f ~/VM_Handover/course_notice_board.sql
```

The dump was exported successfully but restoration was not tested in our session. Use a compatible PostgreSQL version and client; the original developer guide mentions PostgreSQL 16, whereas this deployment used 18.6.

### 6. Run and test the application

```bash
cd ~/project
source venv/bin/activate
set -a; source .env; set +a
gunicorn --workers 2 --bind 127.0.0.1:8000 run:app
```

From another Ubuntu terminal:

```bash
curl http://127.0.0.1:8000/api/health
curl http://127.0.0.1:8000/api/announcements
```

The health endpoint should report `status: success`. Stop the manually launched Gunicorn with Ctrl+C in its own terminal before starting the service below. During initial development we also tested `python run.py` on port 5000; it enables Flask debug mode and should not be left running or exposed in deployment.

### 7. Configure systemd

Create `/etc/systemd/system/noticeboard.service` using `sudo nano`. The following is a repeatable configuration matching the tested service layout. If using the handover file directly, review its contents first. Replace `aya` and `/home/aya/project` if deploying under a different account.

```ini
[Unit]
Description=Course Notice Board Application
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=aya
WorkingDirectory=/home/aya/project
EnvironmentFile=/home/aya/project/.env
ExecStart=/home/aya/project/venv/bin/gunicorn --workers 2 --bind 127.0.0.1:8000 run:app
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now noticeboard
systemctl status noticeboard --no-pager
curl http://127.0.0.1:8000/api/health
```

This allows the app to run without an open terminal and start automatically at boot.

### 8. Configure Nginx

Create `/etc/nginx/sites-available/noticeboard`:

```nginx
server {
    listen 80;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

On a fresh VM:

```bash
sudo ln -s /etc/nginx/sites-available/noticeboard /etc/nginx/sites-enabled/noticeboard
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
curl http://127.0.0.1/api/health
```

Open `http://192.168.8.142` on Windows (use the current VM IP). The app should appear without specifying port 8000. PostgreSQL and Gunicorn remain bound to localhost. This is an HTTP lab deployment, not a public production service.

### 9. Verify operation and persistence

Post a test announcement using Instructor view, then check Student view. The original test announcement was titled `IOT Quiz`.

```bash
curl http://127.0.0.1/api/announcements
psql -h 127.0.0.1 -U noticeuser -d course_notice_board -W
```

```sql
\dt
SELECT * FROM announcements;
\q
```

Test failure and recovery:

```bash
sudo systemctl stop noticeboard
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/api/health
sudo systemctl start noticeboard
curl -fsS http://127.0.0.1/api/health
curl -fsS http://127.0.0.1/api/announcements
```

The observed failure was HTTP 502. After restarting the service, the announcement remained available. Check automatic startup with `systemctl is-enabled nginx postgresql noticeboard`. For reboot evidence, reboot safely and check `systemctl is-active nginx postgresql noticeboard`, the current IP and the stored announcement again. The services were observed active after the reported reboot sequence; keep explicit boot evidence for the final report.

### 10. Measurements

Use the same measurement scope across all four deployment models. The following commands were used for the VM baseline (one app instance, two Gunicorn workers):

```bash
sudo -v
sudo systemctl stop noticeboard
time (
    sudo systemctl start noticeboard &&
    timeout 30 bash -c '
        until curl -fsS --max-time 2 http://127.0.0.1/api/health >/dev/null 2>&1; do
            sleep 0.2
        done'
)
echo $?
df -h /
du -sh ~/project
sudo du -sh /var/lib/postgresql/18/main
free -m
systemctl status noticeboard --no-pager
```

| Course comparison metric | Observed VM result |
|---|---|
| Time to start service | 0.266 s (one successful trial, exit code 0; VM already running) |
| Disk space used | 12 GiB root filesystem used; 34 MiB app including venv; 63 MiB PostgreSQL cluster data |
| Memory used when idle | 1391 MiB whole guest; 73.7 MiB app service |
| Behaviour when app stopped | HTTP 502 with one instance; manual recovery, data retained |
| Effort to run four copies | One systemd template, three additional service starts, one Nginx upstream change and reload; four health checks passed |

Peak application memory was 74.2 MiB. The disk figures exclude different things: 12 GiB includes the guest OS, while 34 and 63 MiB are directory sizes only. No timed scaling effort or throughput benchmark was collected. Repeat startup measurements if the team needs an average.

### 11. Optional scaling and failover demonstration

This experiment was performed on the same VM, not on four separate VMs. Back up the working configuration first. The handover includes both the template and the scaled Nginx configuration.

```bash
sudo cp /etc/nginx/sites-available/noticeboard /etc/nginx/sites-available/noticeboard.backup
sudo cp ~/VM_Handover/noticeboard@.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start noticeboard@8001 noticeboard@8002 noticeboard@8003
for port in 8000 8001 8002 8003; do
    curl -fsS http://127.0.0.1:$port/api/health; echo
done
```

The template uses `%i` in the Gunicorn bind address to select the port. Each copy has two workers and shares the same database. Review paths and usernames before installing the template. Copy the saved scaled config (an upstream with four localhost servers and `X-Backend-Server: $upstream_addr` response header):

```bash
sudo cp ~/VM_Handover/nginx_scaled.conf /etc/nginx/sites-available/noticeboard
sudo nginx -t && sudo systemctl reload nginx
```

Only continue if the test and reload succeed.

```bash
for i in {1..8}; do
    curl -fsS -D - -o /dev/null http://127.0.0.1/api/health | grep -i X-Backend-Server
done
sudo systemctl stop noticeboard@8001
for i in {1..8}; do
    curl -sS --max-time 5 -D - -o /dev/null http://127.0.0.1/api/health | grep -Ei 'HTTP/|X-Backend-Server'
done
sudo systemctl start noticeboard@8001
```

Observed distribution before failure: 3, 2, 2 and 1 requests on ports 8000–8003. After stopping 8001, all eight requests returned HTTP 200; ports 8000, 8002 and 8003 served 2, 3 and 3 successful requests respectively. One request attempted 8001 before Nginx retried 8002. This demonstrates application-level redundancy, not full high availability: the VM, Nginx and database are shared points of failure.

Restore the baseline before stopping the extra copies:

```bash
sudo cp /etc/nginx/sites-available/noticeboard /etc/nginx/sites-available/noticeboard.scaled
sudo cp /etc/nginx/sites-available/noticeboard.backup /etc/nginx/sites-available/noticeboard
sudo nginx -t && sudo systemctl reload nginx
```

Only after successful reload:

```bash
sudo systemctl stop noticeboard@8001 noticeboard@8002 noticeboard@8003
systemctl is-active nginx postgresql noticeboard
curl -fsS http://127.0.0.1/api/health
curl -fsS http://127.0.0.1/api/announcements
```

### 12. Handover and next stage

The application source and `VM_Engineering/` folder can be shared with the container engineer. Use `run:app`, `requirements.txt`, `DATABASE_URL`, `/api/health` and `/api/announcements`. The database hostname in Docker must be the database container's network name, not localhost. The VM-specific systemd and Nginx files are reference material, not required inside the application container. The database backup is optional test data; use synthetic data only and inspect it before sharing.

To recreate the handover on the VM (the local export folder is named `VM_Handover`):

```bash
mkdir -p ~/VM_Handover
cp /etc/systemd/system/noticeboard.service ~/VM_Handover/
cp /etc/systemd/system/noticeboard@.service ~/VM_Handover/
cp /etc/nginx/sites-available/noticeboard ~/VM_Handover/nginx_single.conf
cp /etc/nginx/sites-available/noticeboard.scaled ~/VM_Handover/nginx_scaled.conf
pg_dump -h 127.0.0.1 -p 5432 -U noticeuser -W -O -x -d course_notice_board -f ~/VM_Handover/course_notice_board.sql
ls -lh ~/VM_Handover
```

From Windows PowerShell:

```powershell
scp -r aya@192.168.8.142:/home/aya/VM_Handover "D:\project cloud"
```

After transferring the files, place them in `VM_Engineering/` in the repository.

For Stage 4, PostgreSQL will remain on this VM and the Kubernetes application will connect to it. Remote database access is not configured yet. Coordinate network reachability, restricted database access and new credentials before opening port 5432. Save a powered-off VM snapshot as a rollback point; completion of the new snapshot was not confirmed in the recorded session. A snapshot is not an independent backup.

### 13. Troubleshooting

- `502 Bad Gateway`: check `systemctl status noticeboard` and `journalctl -u noticeboard -n 50 --no-pager`.
- Database authentication error: check the username and database password; update `.env` and restart the service if credentials change.
- Nginx syntax error: run `sudo nginx -t`, fix the reported line and reload only after a successful test. An extra closing brace caused a failed reload during our experiment.
- Shutdown blocked: close or log out of the desktop session and use a normal Ubuntu shutdown. Do not force power off during updates.

Reference: CET322 Course Project, academic year 2026/2027, sections 3, 6, 7.2 and 9; original Course Notice Board source and README. AI assistance was used for configuration guidance, debugging and drafting documentation; the deployment and recorded tests were executed by the VM engineer. Review commands and evidence before submission.
