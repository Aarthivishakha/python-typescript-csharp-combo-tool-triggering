# FIXTURE: deliberately insecure Terraform for IaC scanners. Never apply. Fake account/resources.
provider "aws" {
  region = "us-east-1"
}

# Open to the world on SSH and RDP.
resource "aws_security_group" "open_admin" {
  name        = "fixture-open-admin"
  description = "SSH and RDP open to 0.0.0.0/0"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3389
    to_port     = 3389
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Bucket without encryption.
resource "aws_s3_bucket" "unencrypted" {
  bucket = "fake-example-orderkit-unencrypted"
}

# Public bucket: public-read ACL and the public access block turned off.
resource "aws_s3_bucket" "public" {
  bucket = "fake-example-orderkit-public"
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "public" {
  bucket                  = aws_s3_bucket.public.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}
