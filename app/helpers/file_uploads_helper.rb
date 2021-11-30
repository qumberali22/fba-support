module FileUploadsHelper

  def aws_params(bucket, file_name)
    {
      bucket: bucket,
      key: file_name,
      content_type: 'application/json',
      acl: 'public-read',
      expires_in: 86400,
    }
  end
end
