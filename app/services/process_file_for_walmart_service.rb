class ProcessFileForWalmartService

  def initialize (file)
    @file = file
  end

  def start_process
    PreProcessingOfWalmartFileWorker.perform_async(@file.id)
  end

end