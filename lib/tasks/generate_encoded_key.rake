namespace :encoded do
  desc "Generate Encode Key using User's email address"
  task generate_key: :environment do
    User.all.each do |user|
      parsed_id = user.id.to_s.rjust(5, '0')
      user.update(referral_code: "#{user.initals}#{parsed_id}")
      puts "Code Updated------------------------------------ #{user.id}"
    end
  end
end
