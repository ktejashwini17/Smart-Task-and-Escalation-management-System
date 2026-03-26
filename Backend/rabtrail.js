import amqp from "amqplib";
import { v4 as uuid } from "uuid";

async function sendCeleryTask() {
  const conn = await amqp.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "celery"; // Celery default queue

  await channel.assertQueue(queue, { durable: true });

  const taskName = "rabitmqtrail.process_data";


  const msg = {
    task: taskName,
    id: uuid(),
    args: ["hello from node"],
    kwargs: {},
    retries: 0
  };

  channel.sendToQueue(queue, Buffer.from(JSON.stringify(msg)), {
    contentType: "application/json",
    contentEncoding: "utf-8",
    headers: {
      "lang": "py",
      "task": taskName,
      "id": msg.id,
      "argsrepr": "(hello from node)",
      "kwargsrepr": "{}"
    }
  });

  console.log("Task sent →", msg);
  setTimeout(() => conn.close(), 1000);
}

sendCeleryTask();
