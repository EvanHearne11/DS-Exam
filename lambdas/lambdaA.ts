import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const snsMessage = record.Sns;


    const eventData = JSON.parse(snsMessage.Message) as Event;

    // Get the message attributes
    const venueType = snsMessage.MessageAttributes.venue_type.Value;
    const eventType = snsMessage.MessageAttributes.event_type.Value;

    
    const dbEvent: DBEventItem = {
      ...eventData,
      venueType: venueType as DBEventItem["venueType"],
      eventType: eventType as DBEventItem["eventType"],
    };
    
if (dbEvent.eventType === "Sport" && dbEvent.venueType === "Theatre") {
  throw new Error("Sport events cannot be held in a Theatre");
}

  
    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: dbEvent,
      })
    );
  }
};
