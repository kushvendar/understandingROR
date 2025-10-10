require "test_helper"

class TodoappsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @todoapp = todoapps(:one)
  end

  test "should get index" do
    get todoapps_url, as: :json
    assert_response :success
  end

  test "should create todoapp" do
    assert_difference("Todoapp.count") do
      post todoapps_url, params: { todoapp: { description: @todoapp.description, done: @todoapp.done, due_on: @todoapp.due_on, title: @todoapp.title } }, as: :json
    end

    assert_response :created
  end

  test "should show todoapp" do
    get todoapp_url(@todoapp), as: :json
    assert_response :success
  end

  test "should update todoapp" do
    patch todoapp_url(@todoapp), params: { todoapp: { description: @todoapp.description, done: @todoapp.done, due_on: @todoapp.due_on, title: @todoapp.title } }, as: :json
    assert_response :success
  end

  test "should destroy todoapp" do
    assert_difference("Todoapp.count", -1) do
      delete todoapp_url(@todoapp), as: :json
    end

    assert_response :no_content
  end
end
