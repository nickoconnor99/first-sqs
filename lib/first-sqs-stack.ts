import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as cdk from "aws-cdk-lib/core";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as lambdaBase from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Construct } from "constructs";
import path from "path";
import { Function, Code } from "aws-cdk-lib/aws-lambda";

export class FirstSqsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const queue = new sqs.Queue(this, "MyQueue", {
      queueName: `${this.stackName}-orders-queue`,
      visibilityTimeout: cdk.Duration.seconds(30),
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Create Producer Lambda (API Gateway -> SQS)
    const producerLambda = new NodejsFunction(this, "ProducerLambda", {
      runtime: Runtime.NODEJS_20_X,
      handler: "producer",
      entry: path.join(__dirname, "../src/lambda/handler.ts"),
      functionName: `${this.stackName}-ProducerLambda`,
      environment: {
        QUEUE_URL: queue.queueUrl,
      },
    });

    queue.grantSendMessages(producerLambda);

    // Create Consumer Lambda (SQS -> Lambda)
    const consumerLambda = new NodejsFunction(this, "ConsumerLambda", {
      runtime: Runtime.NODEJS_20_X,
      handler: "consumer",
      entry: path.join(__dirname, "../src/lambda/handler.ts"),
      functionName: `${this.stackName}-ConsumerLambda`,
    });

    consumerLambda.addEventSource(
      new SqsEventSource(queue, {
        batchSize: 1,
      }),
    );

    // Set up API Gateway to trigger the Producer Lambda
    const api = new apigateway.RestApi(this, "OrdersAPI", {
      restApiName: "Orders Service",
    });

    const ordersResource = api.root.addResource("orders");
    ordersResource.addMethod(
      "POST",
      new apigateway.LambdaIntegration(producerLambda),
    );

    new cdk.CfnOutput(this, "APIUrl", {
      value: api.url ?? "Something went wrong with the deploy",
    });
  }
}
