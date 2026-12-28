import json
import uuid
from datetime import datetime, timezone
import boto3

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("QuizScores")

def lambda_handler(event, context):
    try:
        body = json.loads(event.get("body") or "{}")
        candidate_name = body.get("candidateName", "Anonymous").strip() or "Anonymous"
        category = body.get("category", "All")
        score = int(body.get("score", 0))
        total = int(body.get("total", 0))

        item = {
            "scoreId": str(uuid.uuid4()),
            "candidateName": candidate_name,
            "category": category,
            "score": score,
            "total": total,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

        table.put_item(Item=item)

        return {
            "statusCode": 201,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "POST,OPTIONS"
            },
            "body": json.dumps({"message": "Score saved", "item": item})
        }
    except Exception as e:
        return {
            "statusCode": 400,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({"error": str(e)})
        }