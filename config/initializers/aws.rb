if Rails.env == 'production'
	# Aws.config.update({
	#   region: 'us-east-1',
	#   credentials: Aws::Credentials.new(ENV['AWS_ACCESS_KEY_ID'], ENV['AWS_SECRET_ACCESS_KEY']),
	# })

	# S3_BUCKET = Aws::S3::Resource.new.bucket(ENV['S3_BUCKET'])

	Aws.config.update({
	  region: 'us-east-1',
	  credentials: Aws::Credentials.new('AKIAI73YRADNUJIC4L7Q', 'V1WNLB07QtuQfSPhq96QUbnOJRivpvuYb5MV2hqt'),
	})
	
	S3_BUCKET = Aws::S3::Resource.new.bucket('fba-skynets-csvs')
else
	# Aws.config.update({
	#   region: 'us-east-1',
	#   credentials: Aws::Credentials.new(ENV['AWS_ACCESS_KEY_ID'], ENV['AWS_SECRET_ACCESS_KEY']),
	# })

	# S3_BUCKET = Aws::S3::Resource.new.bucket(ENV['S3_BUCKET'])



	Aws.config.update({
	  region: 'us-east-1',
	  credentials: Aws::Credentials.new('AKIAI73YRADNUJIC4L7Q', 'V1WNLB07QtuQfSPhq96QUbnOJRivpvuYb5MV2hqt'),
	})
	
	S3_BUCKET = Aws::S3::Resource.new.bucket('fba-skynets-csvs')
end