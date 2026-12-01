# Course Notice Board

A web-based application for managing and displaying course announcements and notices. The application uses **Flask** for the backend and **PostgreSQL** as its database.

## Technologies Used

- Python
- Flask
- PostgreSQL 16
- Psycopg 3
- HTML
- CSS
- JavaScript

## Project Requirements

Before running the application, make sure you have:

- Python 3.10 or later
- PostgreSQL 16 or a compatible PostgreSQL server
- pip (Python package manager)

**Important:** PostgreSQL is required for the application to work. However, it does not have to be installed directly on your Windows computer. The application only needs access to a running PostgreSQL database.

---

## Database Setup – Important Note

The database setup depends on where you are running the application.

### 1. Local Development on Windows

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



### 2. Running the Application on a Virtual Machine (VM)

If the application is running on a Virtual Machine, you do **not** need to install PostgreSQL on your Windows host machine.



**Important:** PostgreSQL is still required, but it does not have to be installed on the Windows host machine. The application only needs a valid connection to a PostgreSQL database.

---

## Installation and Running

### Step 1: Clone or Download the Project

Download the project and open its directory in Visual Studio Code.

### Step 2: Create a Virtual Environment

On Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1

```


### Step 3: Install Dependencies

Run:

```bash
pip install -r requirements.txt
```

### Step 4: Configure the Database Connection

Set the `DATABASE_URL` environment variable according to your PostgreSQL server.

Windows PowerShell:

```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/course_notice_board"
```

Make sure to replace the username, password, host, port, and database name with your actual PostgreSQL connection details.

### Step 5: Run the Application

Start the application:

```bash
python run.py
```

The application should now be running.

Open the local address displayed in the terminal in your web browser.

---

## Database Initialization

The application uses PostgreSQL for storing its data.

The required database table is created automatically by the application during initialization, provided that:

- The PostgreSQL server is running.
- The target database already exists.
- The configured database credentials are valid.
- The application can connect to the database.

You must create the PostgreSQL database before starting the application when running on widows.

---



## Project Structure

```text
Course-Notice-Board/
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
├── venv/                   # Virtual environment
├── .env.example            # Environment variables template
├── .gitignore              # Git ignored files
├── README.md               # Project documentation
├── requirements.txt        # Python dependencies
└── run.py                  # Application entry point
```
