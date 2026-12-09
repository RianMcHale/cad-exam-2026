/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const recordBody = JSON.parse(record.body);
    const snsMessage = JSON.parse(recordBody.Message);
    const commandOutput = await ddbDocClient.send(
      new GetCommand({
        TableName: process.env.TABLE_NAME,
        Key: { id: snsMessage.eventId },
      })
    );
    const ticketsSold = (commandOutput.Item?.ticketsSold ?? 0) + snsMessage.quantity;
    // event driven architecture lab, sns subscription filtering
    await ddbDocClient.send(
      new UpdateCommand({
        TableName: process.env.TABLE_NAME,
        Key: {
          id: snsMessage.eventId,
        },
        UpdateExpression: "SET #attr = :value",
        ExpressionAttributeNames: {
          "#attr": "ticketsSold",
        },
        ExpressionAttributeValues: {
          ":value": ticketsSold,
        },
      })
    );
  }
};
