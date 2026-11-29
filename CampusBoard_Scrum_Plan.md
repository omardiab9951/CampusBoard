# CampusBoard: 3-Week Scrum Plan

**Project:** One Notice Board, Four Deployment Models (CET322, Track B: Education)
**Team:** 7 members | **Duration:** 3 sprints (1 week each) | **Method:** Agile Scrum

---

## 1. Project Goal

Build a simple notice board (**Flask app + PostgreSQL**) where instructors post announcements and students read them. Deploy the **same app 4 ways** (VM, Docker, Kubernetes, Hybrid) and **compare them using our own measurements**.

> The app is only the tool. The marks are in the **deployment, measurements, and explanation**.

---

## 2. Scrum Setup

### Scrum roles

| Scrum role | Who | Job |
|---|---|---|
| **Product Owner** | Course requirements + TA | Decides what "done" means (the project PDF) |
| **Scrum Master** | Team Lead | Runs meetings, removes blockers, talks to the TA |
| **Development Team** | All 7 members | Build, test, document |

---

## 3. Team Roles

| # | Role | Main technical responsibility |
|---|---|---|
| 1 | **Team Lead** (Scrum Master) | Git repo, branches, `.gitignore`, secrets handling, meetings, TA contact |
| 2 | **App Developer** | Flask app, `init.sql`, environment-variable config, `/health` page |
| 3 | **VM Engineer** | Stage 1 (VM + Nginx + PostgreSQL), remote DB access for Stage 4 |
| 4 | **Container Engineer** | Stage 2 (Dockerfile, network, volume) |
| 5 | **Kubernetes Engineer** | Stage 3 (minikube, Deployment, Service, self-healing, scaling) |
| 6 | **Integration & Measurement Lead** | Stage 4 + measurement scripts + Table 7 |
| 7 | **Documentation & Demo Lead** | README, diagrams, report, backup video |

**Rule:** every task has a **driver** (does it) and a **partner** (reviews it and asks "why?"). Everyone must be able to explain the whole system, because the TA asks random members.

---

## 4. Agreed Standards (decide on Day 1)

**Environment variable names** (same in every stage):

`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`

**Database table** (one shared file, `init.sql`):

```sql
CREATE TABLE notices (
  id SERIAL PRIMARY KEY,
  title TEXT,
  message TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Repository structure** (each person works in their own folder to avoid merge conflicts):

```
campusboard/
├── app/        # Flask code, requirements.txt, templates, init.sql
├── vm/         # VM installation steps, Nginx config
├── docker/     # Dockerfile, docker-compose (optional)
├── k8s/        # Kubernetes YAML files
├── hybrid/     # Stage 4 notes and config
├── measure/    # Measurement scripts and results
└── docs/       # Diagrams, screenshots, report
README.md
.gitignore
```

---

## 5. Sprint 1 (Week 1): Foundation + Stage 1 (VM)

**Sprint goal:** The notice board runs on an Ubuntu VM and opens in the host browser through Nginx.

**TA sees at the end:** approved proposal, working repo, and the app served through Nginx from the VM, with repeatable install steps.

| Member | Tasks |
|---|---|
| **Team Lead** | Create the GitHub repo, folders, and `.gitignore`. Write the one-page proposal (D1) with the team. Agree the variable names. Run planning and stand-ups. |
| **App Developer** | Build the Flask app: home page (list notices, newest first), post form, `/health`. Read DB settings from environment variables. Write `init.sql`. **Finish by Day 2.** |
| **VM Engineer** | Create the Ubuntu VM in VirtualBox. Install Nginx, Flask, and PostgreSQL. Serve the app through Nginx. Write the installation steps. |
| **Container Engineer** | Install Docker. Write a first draft of the `Dockerfile` as soon as the app is ready. |
| **Kubernetes Engineer** | Install minikube and kubectl. Practice with a public image (such as `nginx`). Write down the commands. |
| **Integration Lead** | Write the measurement scripts (start time, disk, memory). Measure the VM setup. |
| **Documentation Lead** | Create the README skeleton. Draw the first architecture sketch. Document Stage 1 with screenshots. |

**Done when:**
- [ ] Proposal (D1) approved by the TA
- [ ] App works locally and reads settings from environment variables
- [ ] App opens in the host browser through Nginx on the VM
- [ ] VM install steps written and tested by someone other than the VM Engineer
- [ ] VM measurements recorded

---

## 6. Sprint 2 (Week 2): Stage 2 (Docker) + Stage 3 (Kubernetes)

**Sprint goal:** The same app runs in containers, then on Kubernetes with self-healing and scaling.

**TA sees at the end:** two containers on one network with a volume, data surviving a restart, then 2 replicas behind a Service, a deleted Pod replaced, and a scale from 2 to 4 with one command.

> Official Checkpoint 1 covers **VM and containers together**. Ask the TA whether Docker is expected at the end of Sprint 1. If yes, the Container Engineer finishes Stage 2 in Week 1.

| Member | Tasks |
|---|---|
| **Team Lead** | Run planning and stand-ups. Review pull requests. Confirm with the TA how the database should run in Stage 3. Help unblock Docker and Kubernetes problems. |
| **App Developer** | Fix any app bugs found during packaging. Help the Container and Kubernetes Engineers. Check that the app starts correctly with the environment variables. |
| **VM Engineer** | Prepare the database VM for Stage 4: set PostgreSQL `listen_addresses`, edit `pg_hba.conf`, set a reachable network mode, and note the VM's IP. |
| **Container Engineer** | **Days 1-3:** finish the `Dockerfile`, build the image, run app + PostgreSQL as two containers on one Docker network, and keep data in a **volume**. Prove data survives a restart. Share the image with the Kubernetes Engineer early. |
| **Kubernetes Engineer** | **Days 3-6:** write the Deployment (2 replicas) and Service YAML, and deploy PostgreSQL in minikube. Show **self-healing** (delete a Pod) and **scaling** (2 to 4). Keep the YAML in `k8s/`. |
| **Integration Lead** | **Early in the week, test that minikube can reach the VM's IP.** Measure Docker and Kubernetes (start time, disk, memory, behavior when the app stops, effort to run 4 copies). |
| **Documentation Lead** | Document Stages 2 and 3 with steps and screenshots. Start the report outline. Draw the Docker and Kubernetes diagrams. |

**Done when:**
- [ ] Two containers communicate, and data survives a container restart
- [ ] 2 replicas are `Running` behind a Service
- [ ] A deleted Pod is replaced automatically
- [ ] Scaled from 2 to 4 replicas with one command
- [ ] Dockerfile and YAML files are in Git
- [ ] The VM-to-Kubernetes connection test is done (even a simple one)
- [ ] Docker and Kubernetes measurements recorded

---

## 7. Sprint 3 (Week 3): Stage 4 (Hybrid) + Measurements + Report + Demo

**Sprint goal:** The app on Kubernetes uses the database on the VM, and the whole project is documented and rehearsed.

**TA sees at the end:** the hybrid system working, data surviving Pod deletion, the completed report and README, the backup video, and the final demonstration.

| Member | Tasks |
|---|---|
| **Team Lead** | Run the sprint. Collect the contribution table and peer evaluations (D7). Final repo check: no passwords, clean structure. |
| **App Developer** | Support Stage 4 debugging. Help with the report and demo answers. |
| **VM Engineer** | Make sure PostgreSQL on the VM accepts connections from the cluster. Give the IP, database name, user, and password to the Integration Lead. Fix connection problems. |
| **Container Engineer** | Help with Stage 4 problems. Check that the same image works with `DB_HOST` set to the VM's IP. Help with measurements. |
| **Kubernetes Engineer** | Update the Deployment so that `DB_HOST` is the VM's IP, passwords come from a Kubernetes **Secret**, and the in-cluster database is no longer used. Run the self-healing test. |
| **Integration Lead** | **Stage 4:** connect the app on Kubernetes to the database on the VM. Delete the app Pods and prove the data is still there. Measure the hybrid. Finish **Table 7**. |
| **Documentation Lead** | Finish the hybrid diagram and explain why each component is placed where it is. Write the report (max 8 pages). Finish the README. Record the 3-minute backup video. |

**Done when:**
- [ ] The app on Kubernetes reads and writes the database on the VM
- [ ] Data remains after the Pods are deleted
- [ ] Table 7 completed with **our own** measurements
- [ ] Report done (max 8 pages), including the AI-use statement
- [ ] README tested by a member who did not write it, starting from a clean machine
- [ ] Backup video recorded (about 3 minutes, all four models)
- [ ] Contribution table and peer evaluations submitted
- [ ] Demo rehearsed twice, including a live Pod deletion

---

## 8. The Goal of Each Deployment Model

| Model | Goal | What we prove | Analogy |
|---|---|---|---|
| **1. VM** | Run the service on a full guest OS on a hypervisor | The app opens in the host browser through Nginx | A rented apartment |
| **2. Containers** | Package the app so it runs the same everywhere | Two containers communicate, and data survives restarts through a volume | Furnished rooms |
| **3. Kubernetes** | Let a cluster run, repair, and scale the containers | Self-healing and scaling from 2 to 4 | A building manager |
| **4. Hybrid** | Put each component on the platform that suits it | The app on Kubernetes uses the database on the VM, and the data survives Pod deletion | A vault plus flexible rooms |

---

## 9. Blockers (who waits for whom)

```
Flask app ──► VM (Stage 1)
    │
    └──► Docker image (Stage 2) ──► Kubernetes (Stage 3) ──► Hybrid (Stage 4)
                                                                ▲
                                       Database VM (Stage 1) ───┘
```

| Blocker (must finish first) | Who is waiting | Fix |
|---|---|---|
| **Team Lead:** repo and folders | Everyone | Do it on Day 1 |
| **App Developer:** working Flask app | VM Eng, Container Eng | Finish a minimal version in 2 days |
| **App Developer:** environment variables | Container, K8s, Integration | Agree the variable names on Day 1 |
| **VM Engineer:** PostgreSQL on the VM | App Dev (testing), Integration Lead | Install PostgreSQL first |
| **Container Engineer:** working image | K8s Engineer | Share a first working image early. The K8s Engineer practices with `nginx` meanwhile. |
| **K8s Engineer:** working minikube cluster | Integration Lead | Install minikube in Sprint 1 |
| **VM Engineer:** remote DB access | Integration Lead | Prepare in Sprint 2, not Sprint 3 |
| **Stages finished** | Documentation Lead, Integration Lead | Document and measure at the end of each stage |

**Other blockers:**
- **Weak laptops:** VirtualBox + minikube need RAM and CPU. Ask for a lab machine in Week 1.
- **Merge conflicts:** each person works in their own folder.
- **Missing notes:** whoever builds a stage writes the steps while building.

**Rule:** say "I'm blocked" in the stand-up **the same day**.

---

## 10. Measurements (Table 7)

Measure right after each stage, not only at the end.

| Measure | VM | Containers | Kubernetes | Hybrid |
|---|---|---|---|---|
| Time to start the service | | | | |
| Disk space used | | | | |
| Memory used when idle | | | | |
| Behavior when the app is stopped | | | | |
| Effort to run four copies | | | | |
