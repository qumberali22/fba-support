class CloseInvoicesService

  def start(invoice_model, month, year)
    invoices  = invoice_model.constantize.where(status: 'Open', month: month, year: year)
    invoices.each do |invoice|
      invoice.update(status: 'Closed', approval_date: Time.current)
      UserMailer.invoice_closed(invoice.user, invoice, invoice_model == 'StorageInvoice' ? 'Storage' : 'Removal').deliver_now
    end
  end

end