class ProcessFileForAmazonService

  def initialize (file)
    @file = file
  end

  def start_process
    PreProcessingOfAmazonFileWorker.perform_async(@file.id)
  end
end
