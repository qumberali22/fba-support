namespace :encoded do
  desc "Generate Encode Key using User's email address"
  task generate_key: :environment do
    User.all.each do |user|
      first_character = user.first_name.first.blank? ? "S" : user.first_name.first.upcase
      last_character = user.last_name.first.blank? ? "S" : user.last_name.first.upcase
      id = user.id.to_s.rjust(5, '0')
      user.update(referral_code: "#{first_character}#{last_character}#{id}")
      puts "Code Updated------------------------------------ #{user.id}"
    end
  end
end
