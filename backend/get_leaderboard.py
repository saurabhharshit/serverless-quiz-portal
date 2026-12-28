import json
from decimal import Decimal
import boto3

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("QuizScores")

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super().default(obj)

def lambda_handler(event, context):
    response = table.scan()
    items = response.get("Items", [])

    # Sort highest score first, then newest first
    items.sort(key=lambda x: (float(x.get("score", 0)), x.get("timestamp", "")), reverse=True)
    top_scores = items[:20]

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET,OPTIONS"
        },
        "body": json.dumps(top_scores, cls=DecimalEncoder)
    }