
desc "Pause Subscription for Users"
task sync_unverified_order_items: :environment do
  users = User.where.not(auto_ordering_auth_token: [nil, ""])

  begin
  payload = { emails: users.map(&:email) }
  response = HTTParty.post("#{ENV['AO_API_URL']}/unauthorized/orders/non-verified-count", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
  if response.parsed_response["success"]
    records = response.parsed_response["data"]
    records.each do |record|
      users.find_by(email: record["email"]).update(unverified_order_items_count: record["unverified_order_items_count"])
    end
  end
  rescue => e
  end
end

