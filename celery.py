from datetime import timedelta, datetime, date, time
from celery import Celery
from zoneinfo import ZoneInfo

from celery.schedules import crontab
from pymongo import MongoClient
from dotenv import load_dotenv
from email.message import EmailMessage
import smtplib
import os

load_dotenv()
MAIL_USER = os.getenv("MAIL_USER")
MAIL_PASS = os.getenv("MAIL_PASS")

app = Celery(
    "tasks",
    broker="amqp://guest:guest@localhost:5672//",
    backend=None
)

app.conf.timezone = "Asia/Kolkata"
app.conf.enable_utc = False
app.conf.task_ignore_result = True

IST = ZoneInfo("Asia/Kolkata")

client = MongoClient("mongodb://localhost:27017/")
db = client["timepass2"]
tasks_collection = db["tasks"]
workers_collection = db["workers"]
managers_collection = db["managers"]

PRIORITY_THRESHOLDS = {
    "High":   [24, 12, 10, 8, 6, 1],
    "Medium": [24, 10, 6, 1],
    "Low":    [24, 10, 1]
}

def sendmail(receiver, subject, body):
    try:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = MAIL_USER
        msg["To"] = receiver
        msg.set_content(body)
        with smtplib.SMTP("smtp.gmail.com", 587) as smtp:
            smtp.starttls()
            smtp.login(MAIL_USER, MAIL_PASS)
            smtp.send_message(msg)
        print(f"✔ Email sent to {receiver}")
    except Exception as e:
        print(f"✘ Email sending failed: {e}")

def notifier_worker(task_id, taskname, hours_left):
    workers = workers_collection.find({"tasksdata.taskid": task_id})
    for employee in workers:
        email = employee.get("email")
        subject = "Deadline Approaching"
        body = (
            f"Your task '{taskname}' (ID: {task_id}) is approaching.\n"
            f"Time left: {round(hours_left, 2)} hours."
        )
        sendmail(email, subject, body)

def notifier_manager(task_id, taskname, hours_left, managerid,overdueworkers):
    manager = managers_collection.find_one({"id": managerid})
    if not manager:
        print(f"Manager {managerid} not found")
        return
    email = manager.get("email")
    subject = "Task Deadline Missed"
    body = (
        f"The task '{taskname}' (ID: {task_id}) has missed its deadline.\n"
        f"It is delayed by {abs(round(hours_left, 2))} hours.\n"
        f"People Crossed the DeadLine are {overdueworkers}"
    )
    sendmail(email, subject, body)

@app.task
def check_deadlines():
    print("\n--- Checking Tasks ---")
    today = date.today()

    for task in tasks_collection.find():
        deadline_str = task.get("deadline")
        priority = task.get("priority", "Low")
        task_id = task.get("taskid")
        task_name = task.get("taskname", "Untitled")
        managerid = task.get("managerid")
        alerted_thresholds = task.get("alerted_thresholds", [])
        miss_alert_sent = task.get("miss_alert_sent", False)

        if not deadline_str:
            continue

        try:
            deadline_date = datetime.strptime(deadline_str.strip(), "%Y-%m-%d").date()
        except:
            continue

        deadline_dt = datetime.combine(deadline_date, time(0, 0), tzinfo=IST)
        now = datetime.now(IST)
        hours_left = (deadline_dt - now).total_seconds() / 3600

        print(f"Task {task_id} | Priority: {priority} | Hours left: {hours_left}")
        progress=task.get("progress")
        overdueworkers= workers_collection.find({
            "tasksdata": {
                "$elemMatch": {
                    "taskid": task_id,
                    "update": {"$ne": "completed"}
                }
            }
        })
        if hours_left<=0 and overdueworkers:
            workers_collection.update_many(
                {"tasksdata.taskid": task_id},
                {
                    "$set": {
                        "tasksdata.$[elem].progress": "overdue"
                    }
                },
                array_filters=[{"elem.taskid": task_id}]
            )
            for worker in overdueworkers:
                odwemail=worker["email"]
                subject=f"Deadline Missed For the task {task_id}"
                body=f"""Deadline Missed For the task {task_id}!!
The Task Got Escalted to The Manger"""
                sendmail(odwemail, subject, body)

        if hours_left <= 0 and managerid and not miss_alert_sent and progress == "current":
            print(f"⚠ Deadline missed. Notifying manager {managerid}")
            notifier_manager(task_id, task_name, hours_left, managerid,overdueworkers)
            tasks_collection.update_one(
                {"_id": task["_id"]},
                {"$set": {
                    "miss_alert_sent": True,
                    "progress": "overdue"
                }}
            )
            continue

        if hours_left <= 0:
            continue

        for threshold in PRIORITY_THRESHOLDS.get(priority, []):
            if int(hours_left) == threshold and threshold not in alerted_thresholds:
                print(f"⚠ Approaching deadline threshold {threshold} hrs")
                notifier_worker(task_id, task_name, hours_left)
                tasks_collection.update_one(
                    {"_id": task["_id"]},
                    {"$addToSet": {"alerted_thresholds": threshold}}
                )

app.conf.beat_schedule = {
    "check-deadlines-every-hour": {
        "task": "tasks.check_deadlines",
        "schedule": crontab(hour=15, minute=52),
    }
}