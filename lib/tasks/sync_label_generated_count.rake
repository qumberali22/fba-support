
desc "Pause Subscription for Users"
task sync_label_generated_count: :environment do
  users = User.where.not(auto_ordering_auth_token: [nil, ""])

  begin
  response = HTTParty.get("#{ENV['AO_API_URL']}/unauthorized/orders/non-verified-count", headers: { 'Content-Type' => 'application/json', })
  if response.parsed_response["success"]
    records = response.parsed_response["data"]
    records.each do |record|
      users.find_by(id: record["warehouseUserId"]).update(
        labels_generated_count: record["count"]
       )
    end
  end
  rescue => e
  end
end

