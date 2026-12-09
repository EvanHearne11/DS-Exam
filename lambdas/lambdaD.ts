
/* eslint-disable import/extensions, import/no-absolute-path */
import { DynamoDBStreamHandler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { AttributeValue } from "@aws-sdk/client-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: DynamoDBStreamHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    if (record.eventName !== "INSERT" || !record.dynamodb?.NewImage) {
      continue;
    }

    const order = unmarshall(record.dynamodb.NewImage as Record<string, AttributeValue> 
      
    ) as Order;

    await ddbDocClient.send(
      new UpdateCommand({
        TableName: process.env.EVENTS_TABLE_NAME,
        Key: {
          id: order.detail.eventId,
        },
        UpdateExpression:
          "SET ticketsSold = if_not_exists(ticketsSold, :zero) + :quantity",
        ExpressionAttributeValues: {
          ":zero": 0,
          ":quantity": order.detail.quantity,
        },
      })
    );
  }
};
