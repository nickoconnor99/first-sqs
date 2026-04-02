// create two lambdas `producer` and `consumer`
// attach `producer` to http route `orders`
// use [API Gateway V1]
import { APIGatewayProxyEvent, APIGatewayProxyResult, SQSEvent } from 'aws-lambda';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqsClient = new SQSClient({ region: 'eu-west-1' });
const QUEUE_URL = 'https://sqs.eu-west-1.amazonaws.com/123456789012/my-queue';


//producer will be triggered by API Gateway when an HTTP request is made to the `orders` route
export const producer = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const {orderId} = JSON.parse(event.body || '{}');

    await sqsClient.send(new SendMessageCommand({
      QueueUrl: process.env.QUEUE_URL!,
      MessageBody: JSON.stringify({ orderId, timestamp: new Date().toISOString() }),
    }));

   
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Order placed in queue successfully' }),
    };
  } catch (error) {
    console.error('Error sending message to SQS:', error);
    return {    
        statusCode: 500,
        body: JSON.stringify({ message: 'Failed to place order in queue' }),
    };
    }
};

export const consumer = async (event: SQSEvent): Promise<void> => {
  // This function will be triggered by SQS when a message is available
  // You can use AWS Lambda's event source mapping to connect this function to the SQS queue
  // Grab messages from the queue and process them as needed
  console.log('Consumer function triggered', event);

  const messages = event.Records

  for(const message of messages) {
    const { orderId, timestamp } = JSON.parse(message.body);
    console.log(`Processing order ${orderId} placed at ${timestamp}`);
    // Here you can add your business logic to process the order
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing time
    console.log(`Finished processing order ${orderId}`);
  }
};