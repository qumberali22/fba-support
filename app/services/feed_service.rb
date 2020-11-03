class FeedService
  def feed_name(vendor_id, pos_count)
    vendor_name = Vendor.find(vendor_id).name.gsub(/\s/,'_')
    "#{vendor_name}_#{DateTime.now.to_s}_#{pos_count}"
  end

end
