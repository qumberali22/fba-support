namespace :encoded do
  desc "Generate Encode Key using User's email address"
  task generate_key: :environment do
    User.all.each do |user|
      user.manage_referral_code
      puts "Code Updated------------------------------------ #{user.id}"
    end
  end
end
