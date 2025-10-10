class TodoappsController < ApplicationController
  before_action :set_todoapp, only: %i[ show update destroy ]

  # GET /todoapps
  def index
    @todoapps = Todoapp.all

    render json: @todoapps
  end

  # GET /todoapps/1
  def show
    render json: @todoapp
  end

  # POST /todoapps
  def create
    @todoapp = Todoapp.new(todoapp_params)

    if @todoapp.save
      render json: @todoapp, status: :created, location: @todoapp
    else
      render json: @todoapp.errors, status: :unprocessable_content
    end
  end

  # PATCH/PUT /todoapps/1
  def update
    if @todoapp.update(todoapp_params)
      render json: @todoapp
    else
      render json: @todoapp.errors, status: :unprocessable_content
    end
  end

  # DELETE /todoapps/1
  def destroy
    @todoapp.destroy!
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_todoapp
      @todoapp = Todoapp.find(params.expect(:id))
    end

    # Only allow a list of trusted parameters through.
    def todoapp_params
      params.expect(todoapp: [ :title, :description, :done, :due_on ])
    end
end
