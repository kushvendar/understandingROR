class CreateTodoapps < ActiveRecord::Migration[8.0]
  def change
    create_table :todoapps do |t|
      t.string :title
      t.text :description
      t.boolean :done
      t.date :due_on

      t.timestamps
    end
  end
end
