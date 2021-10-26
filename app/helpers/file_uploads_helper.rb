module FileUploadsHelper

  def aws_params(bucket, file_name)
    {
      bucket: ENV["AWS_BUCKET_FOR_CATALOG_FILE_WALMART"],
      key: file_name,
      content_type: 'application/json',
      acl: 'public-read',
      expires_in: 86400,
    }
  end
end
