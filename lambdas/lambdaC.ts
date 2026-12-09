
/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    // Parse the SQS message
    const recordBody = JSON.parse(record.body);

    // Parse the SNS message
    const order = JSON.parse(recordBody.Message) as Order;

    // Add timestamp
    const orderItem = {
      ...order,
      timeStamp: new Date().toString(),
    };

    // Save order to DynamoDB
    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: orderItem,
      })
    );
  }
};