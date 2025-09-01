#!/bin/bash

# 🚀 AWS Deployment Script for Memory Cards Game
# This script deploys the game to AWS S3 and optionally sets up CloudFront

set -e  # Exit on any error

# Configuration - UPDATE THESE VALUES
BUCKET_NAME="your-memory-game-bucket"
REGION="us-east-1"
CLOUDFRONT_DISTRIBUTION_ID=""  # Leave empty if not using CloudFront
DOMAIN_NAME=""  # Leave empty if not using custom domain

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if AWS CLI is installed
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it first:"
        echo "  https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
        exit 1
    fi
    
    # Check if AWS CLI is configured
    if ! aws sts get-caller-identity &> /dev/null; then
        print_error "AWS CLI is not configured. Please run 'aws configure' first."
        exit 1
    fi
    
    print_success "AWS CLI is installed and configured"
}

# Check if required files exist
check_files() {
    print_status "Checking required files..."
    
    local required_files=(
        "index.html"
        "css/main.css"
        "js/main.js"
        "js/utils/constants.js"
        "js/utils/helpers.js"
        "js/components/Card.js"
        "js/modules/GameEngine.js"
        "js/modules/CardManager.js"
        "js/modules/ScoreManager.js"
        "js/modules/PlayerManager.js"
        "js/modules/AnimationManager.js"
    )
    
    for file in "${required_files[@]}"; do
        if [[ ! -f "$file" ]]; then
            print_error "Required file not found: $file"
            exit 1
        fi
    done
    
    print_success "All required files found"
}

# Create S3 bucket if it doesn't exist
create_bucket() {
    print_status "Checking if S3 bucket '$BUCKET_NAME' exists..."
    
    if aws s3api head-bucket --bucket "$BUCKET_NAME" 2>/dev/null; then
        print_success "Bucket '$BUCKET_NAME' already exists"
    else
        print_status "Creating S3 bucket '$BUCKET_NAME' in region '$REGION'..."
        
        if [[ "$REGION" == "us-east-1" ]]; then
            aws s3api create-bucket \
                --bucket "$BUCKET_NAME" \
                --region "$REGION"
        else
            aws s3api create-bucket \
                --bucket "$BUCKET_NAME" \
                --region "$REGION" \
                --create-bucket-configuration LocationConstraint="$REGION"
        fi
        
        print_success "Bucket '$BUCKET_NAME' created successfully"
    fi
}

# Configure bucket for static website hosting
configure_bucket() {
    print_status "Configuring bucket for static website hosting..."
    
    # Create website configuration
    cat > website-config.json << EOF
{
    "IndexDocument": {
        "Suffix": "index.html"
    },
    "ErrorDocument": {
        "Key": "index.html"
    }
}
EOF
    
    # Apply website configuration
    aws s3api put-bucket-website \
        --bucket "$BUCKET_NAME" \
        --website-configuration file://website-config.json
    
    # Set bucket policy for public read access
    cat > bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$BUCKET_NAME/*"
        }
    ]
}
EOF
    
    aws s3api put-bucket-policy \
        --bucket "$BUCKET_NAME" \
        --policy file://bucket-policy.json
    
    # Clean up temporary files
    rm website-config.json bucket-policy.json
    
    print_success "Bucket configured for static website hosting"
}

# Upload files to S3
upload_files() {
    print_status "Uploading files to S3 bucket..."
    
    # Sync files, excluding development files
    aws s3 sync . "s3://$BUCKET_NAME" \
        --exclude "*.git/*" \
        --exclude "test.html" \
        --exclude "deploy-aws.sh" \
        --exclude "README.md" \
        --exclude "*.log" \
        --exclude "node_modules/*" \
        --exclude ".env*" \
        --delete
    
    print_success "Files uploaded successfully"
}

# Set up CloudFront distribution (optional)
setup_cloudfront() {
    if [[ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]]; then
        print_warning "CloudFront distribution ID not provided, skipping CloudFront setup"
        return
    fi
    
    print_status "Setting up CloudFront distribution..."
    
    # Invalidate CloudFront cache
    aws cloudfront create-invalidation \
        --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
        --paths "/*"
    
    print_success "CloudFront cache invalidated"
}

# Display deployment information
show_deployment_info() {
    local website_url="http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"
    
    print_success "🎉 Deployment completed successfully!"
    echo
    echo "📋 Deployment Summary:"
    echo "  • S3 Bucket: $BUCKET_NAME"
    echo "  • Region: $REGION"
    echo "  • Website URL: $website_url"
    
    if [[ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]]; then
        echo "  • CloudFront: Enabled"
    fi
    
    if [[ -n "$DOMAIN_NAME" ]]; then
        echo "  • Custom Domain: $DOMAIN_NAME"
    fi
    
    echo
    echo "🔗 Next Steps:"
    echo "  1. Test the website at: $website_url"
    echo "  2. Set up a custom domain (optional)"
    echo "  3. Configure CloudFront for better performance (optional)"
    echo "  4. Set up monitoring and analytics"
    echo
    echo "📚 Documentation:"
    echo "  • S3 Console: https://console.aws.amazon.com/s3/buckets/$BUCKET_NAME"
    echo "  • CloudFront Console: https://console.aws.amazon.com/cloudfront/"
}

# Main deployment function
main() {
    echo "🎮 Memory Cards Game - AWS Deployment"
    echo "====================================="
    echo
    
    # Validate configuration
    if [[ "$BUCKET_NAME" == "your-memory-game-bucket" ]]; then
        print_error "Please update BUCKET_NAME in the script before running"
        exit 1
    fi
    
    # Run deployment steps
    check_aws_cli
    check_files
    create_bucket
    configure_bucket
    upload_files
    setup_cloudfront
    show_deployment_info
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Usage: $0 [OPTIONS]"
        echo
        echo "Options:"
        echo "  --help, -h    Show this help message"
        echo "  --dry-run     Show what would be deployed without actually deploying"
        echo
        echo "Before running, update the configuration variables at the top of the script:"
        echo "  • BUCKET_NAME: Your S3 bucket name"
        echo "  • REGION: AWS region (default: us-east-1)"
        echo "  • CLOUDFRONT_DISTRIBUTION_ID: CloudFront distribution ID (optional)"
        echo "  • DOMAIN_NAME: Custom domain name (optional)"
        exit 0
        ;;
    --dry-run)
        print_status "DRY RUN MODE - No changes will be made"
        echo
        echo "Files that would be uploaded:"
        find . -type f \
            -not -path "./.git/*" \
            -not -name "test.html" \
            -not -name "deploy-aws.sh" \
            -not -name "README.md" \
            -not -name "*.log" \
            -not -path "./node_modules/*" \
            -not -name ".env*" | sort
        exit 0
        ;;
    "")
        main
        ;;
    *)
        print_error "Unknown option: $1"
        echo "Use --help for usage information"
        exit 1
        ;;
esac
