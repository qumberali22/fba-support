class ChargeFailedInvoicesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    ManageRequestedInvoicesService.new.manage_payment_status
    # ManageFailedPaymentsService.new.manage_payment_status
  end
end
