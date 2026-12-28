variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

variable "project_name" {
  type    = string
  default = "fundaudit"
}

variable "instance_type" {
  type    = string
  default = "t3.small"
}

variable "key_name" {
  type        = string
  description = "Existing EC2 SSH key pair name in AWS"
}

variable "my_ip_cidr" {
  type        = string
  description = "Your IP in CIDR format for SSH (e.g. 1.2.3.4/32)"
}