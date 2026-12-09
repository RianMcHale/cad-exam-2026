import { SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const recordBody = JSON.parse(record.body); // event driven architecture lab, s3->sqs->lambda 
    console.log("Failed event: ", JSON.stringify(recordBody));
  }
};
