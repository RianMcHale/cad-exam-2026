/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType, EventType } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const message: Event = JSON.parse(record.Sns.Message);
    const attrs = record.Sns.MessageAttributes;
    const venueType = attrs.venue_type.Value as VenueType;
    const eventType = attrs.event_type.Value as EventType;

    if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error(`Invalid event ${message.id}: Sport cannot be in a Theatre`);
    } // event driven architecture lab, dead letter queue

    const item: DBEventItem = { ...message, venueType, eventType };
    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    ); //  event driven architecture lab, sns subscription filtering 
  }
}
