$(document).ready(function () {
  var instructions_modal = $("#mws-intructions-modal");
  if (instructions_modal.data("display-modal")) {
    instructions_modal.appendTo("body").modal("show");
  }
});

