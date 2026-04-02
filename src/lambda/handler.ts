// create two lambdas `producer` and `consumer`
// attach `producer` to http route `orders`
// use [API Gateway V1]
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqsClient = new SQSClient({ region: 'eu-west-1' });
const QUEUE_URL = 'https://sqs.eu-west-1.amazonaws.com/123456789012/my-queue';

//producer will be triggered by API Gateway when an HTTP request is made to the `orders` route
export const producer = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const {orderId} = JSON.parse(event.body || '{}');
    const messageBody = JSON.stringify({ orderId, timestamp: new Date().toISOString() });
    // const command = new SendMessageCommand({
    //   QueueUrl: QUEUE_URL,
    //   MessageBody: messageBody,
    // });
    // await sqsClient.send(command);
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Order placed successfully' }),
    };
  } catch (error) {
    console.error('Error sending message to SQS:', error);
    return {    
        statusCode: 500,
        body: JSON.stringify({ message: 'Failed to place order' }),
    };
    }
};

export const consumer = async (): Promise<void> => {
  // This function will be triggered by SQS when a message is available
  // You can use AWS Lambda's event source mapping to connect this function to the SQS queue
  // The implementation of the consumer logic will depend on your specific requirements
  console.log('Consumer function triggered');
};