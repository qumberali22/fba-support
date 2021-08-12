Aws.config.update({
  region: 'us-east-1',
  credentials: Aws::Credentials.new(ENV["AWS_BUCKET_KEY"], ENV["AWS_BUCKET_SECRET"]),
})

S3_BUCKET = Aws::S3::Resource.new.bucket(ENV["AWS_BUCKET_NAME"])
S3_BUCKET_FOR_UPLOADS = Aws::S3::Resource.new.bucket(ENV["AWS_BUCKET_FOR_FILE_UPLOAD"])
S3_CLIENT = Aws::S3::Client.new(region: 'us-west-1',credentials: Aws.config[:credentials])
