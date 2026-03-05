import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as path from 'node:path';
import * as fs from 'node:fs';

interface RhodesConveyorsProps extends cdk.StackProps {
  domainName: string;
  env: {
    account: string | undefined;
    region: string | undefined;
  };
}

export class CdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: RhodesConveyorsProps) {
    super(scope, id, props);

    const domain = props.domainName;
    const hostedZone = cdk.aws_route53.HostedZone.fromLookup(this, 'HostedZone', {
      domainName: 'vberkoz.com',
    });

    const certificate = new cdk.aws_certificatemanager.Certificate(this, 'Certificate', {
      domainName: domain,
      validation: cdk.aws_certificatemanager.CertificateValidation.fromDns(hostedZone),
    });

    const bucket = new cdk.aws_s3.Bucket(this, 'WebsiteBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      blockPublicAccess: cdk.aws_s3.BlockPublicAccess.BLOCK_ALL,
      autoDeleteObjects: true,
      publicReadAccess: false,
    });

    const oai = new cdk.aws_cloudfront.OriginAccessIdentity(this, 'OAI');
    bucket.grantRead(oai);

    const urlRewriteFunction = new cdk.aws_cloudfront.Function(this, 'UrlRewriteFunction', {
      code: cdk.aws_cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri += 'index.html';
  } else if (!uri.includes('.')) {
    request.uri += '/index.html';
  }
  return request;
}
      `),
      runtime: cdk.aws_cloudfront.FunctionRuntime.JS_2_0,
    });

    const distribution = new cdk.aws_cloudfront.Distribution(this, 'Distribution', {
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: cdk.aws_cloudfront_origins.S3BucketOrigin.withOriginAccessIdentity(bucket, {
          originAccessIdentity: oai,
        }),
        viewerProtocolPolicy: cdk.aws_cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations: [{
          function: urlRewriteFunction,
          eventType: cdk.aws_cloudfront.FunctionEventType.VIEWER_REQUEST,
        }],
        cachePolicy: new cdk.aws_cloudfront.CachePolicy(this, 'CachePolicy', {
          cookieBehavior: cdk.aws_cloudfront.CacheCookieBehavior.all(),
          queryStringBehavior: cdk.aws_cloudfront.CacheQueryStringBehavior.all(),
          headerBehavior: cdk.aws_cloudfront.CacheHeaderBehavior.none(),
          defaultTtl: cdk.Duration.seconds(0),
          maxTtl: cdk.Duration.seconds(31536000),
          minTtl: cdk.Duration.seconds(0),
        }),

      },
      domainNames: [domain],
      certificate,
    });

    new cdk.aws_s3_deployment.BucketDeployment(this, 'DeployWebsite2', {
      sources: [
        cdk.aws_s3_deployment.Source.asset(path.join(process.cwd(), '../dist')),
      ],
      destinationBucket: bucket,
      distributionPaths: ['/*'],
      distribution,
      prune: true,
      memoryLimit: 512,
    });

    new cdk.aws_route53.ARecord(this, 'AliasRecord', {
      zone: hostedZone,
      recordName: domain,
      target: cdk.aws_route53.RecordTarget.fromAlias(new cdk.aws_route53_targets.CloudFrontTarget(distribution)),
    });
  }
}
