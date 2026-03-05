#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { CdkStack } from '../lib/cdk-stack';

const app = new cdk.App();
new CdkStack(app, 'RhodesConveyorsStack', {
  domainName: 'rhodesconveyors.vberkoz.com',
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '653268860643',
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
});
