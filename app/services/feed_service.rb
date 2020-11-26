class FeedService
  def feed_name(vendor_id, pos_count)
    vendor_name = Vendor.find(vendor_id).name.gsub(/\s/,'_')
    "#{vendor_name}_#{random_string}_#{pos_count}"
  end

  def random_string
    (0...6).map { (65 + rand(26)).chr }.join
  end

end
