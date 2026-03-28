import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as cdk from "aws-cdk-lib/core";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as lambdaBase from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";
import path from "path";
import { Function, Code } from "aws-cdk-lib/aws-lambda";


export class FirstSqsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create Producer Lambda (API Gateway -> SQS)
    const producerLambda = new Function(this, "ProducerLambda", {
  runtime: Runtime.NODEJS_20_X,
  handler: "handler.producer",
  code: Code.fromAsset(path.join(__dirname, "../src/lambda")),
  functionName: `${this.stackName}-ProducerLambda`,
});

    // Create Consumer Lambda (SQS -> Lambda)
    const consumerLambda = new Function(this, "ConsumerLambda", {
      runtime: Runtime.NODEJS_20_X,
      handler: "handler.consumer",
      code: Code.fromAsset(path.join(__dirname, "../src/lambda")),
      functionName: `${this.stackName}-ConsumerLambda`,
    });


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
