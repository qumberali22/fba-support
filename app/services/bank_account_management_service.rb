class BankAccountManagementService
  def initialize(user)
    @user = user
    @object = "bank_account"
    @country = "US"
    @currency = "USD"
  end

  def get_bank_account(account_id)
    begin
      response = Stripe::Customer.retrieve_source(
        @user.stripe_id,
        account_id,
      )
    rescue => e

    end
  end

  def generate_bank_account(routing_number, account_number, account_holder_type: "individual")
    response = Stripe::Customer.create_source(
      @user.stripe_id,
      { source:
        {
          account_holder_name: @user.full_name,
          account_holder_type: account_holder_type,
          object: @object,
          country: @country,
          currency: @currency,
          routing_number: routing_number,
          account_number: account_number
        }
      },
    )
    response
  end

  def list_accounts
    Stripe::Customer.list_sources(
      @user.stripe_id,
      {object: 'bank_account'},
    )
  end

  def generate_bank_account_by_token(bank_acc_token)
    response = Stripe::Customer.create_source(
                @user.stripe_id,
                {source: bank_acc_token},
              )
  end

end
