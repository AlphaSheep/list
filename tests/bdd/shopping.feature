Feature: Shopping on a phone
  Background:
    Given List app is open

  Scenario: Typing is explicit and Enter keeps rapid entry ready
    Then the "Groceries" list is selected
    And the list is empty
    And no text field is focused
    When I enter "Milk x2" and press Enter
    Then the name field stays ready for typing
    When I enter "Bread" and tap Add
    Then the name field stays ready for typing
    And the items to get are "Milk, Bread"
    And "Milk" shows "🥛" and the note "x2"

  Scenario: Add an item with its count first and correct the count afterward
    When I enter "2x Milk" and press Enter
    Then "Milk" shows "🥛" and the note "2x"
    And the row for "Milk" is in view
    And the name field stays ready for typing
    When I tap "Edit Milk"
    Then the quantity or note field contains "2x"
    When I set the emoji to "🥛" and the note to "3x"
    And I tap "Save changes"
    Then "Milk" shows "🥛" and the note "3x"

  Scenario: Put typed weights and volumes in the item notes while I keep adding items
    When I enter "Chicken 1kg" and press Enter
    And I enter "Cheese 500g" and tap Add
    And I enter "1l Milk" and press Enter
    Then the items to get are "Chicken, Cheese, Milk"
    And "Chicken" shows "🍗" and the note "1kg"
    And "Cheese" shows "🧀" and the note "500g"
    And "Milk" shows "🥛" and the note "1l"
    And the row for "Milk" is in view
    And the name field stays ready for typing

  Scenario: Keep quantities and buying conditions from a pasted list
    When I add a pasted list:
      """
      Chicken 1kg
      Cheese if on special
      1.5 L Milk if available
      """
    Then the items to get are "Chicken, Cheese, Milk"
    And "Chicken" shows "🍗" and the note "1kg"
    And "Cheese" shows "🧀" and the note "if on special"
    And "Milk" shows "🥛" and the note "1.5 L if available"

  Scenario: Paste and tick off items in their saved order
    When I add a pasted list:
      """
      Apples x12

      Bread
      Milk
      """
    And I tap the row for "Milk"
    And I tap the row for "Apples"
    Then the items to get are "Bread"
    And the completed items are "Apples, Milk"
    And completed names are struck through
    When I reload List app
    Then the completed items are "Apples, Milk"
    And "Apples" shows "🍎" and the note "x12"
    And no text field is focused
    When I tap the row for "Apples"
    Then the items to get are "Apples, Bread"
    And the completed items are "Milk"

  Scenario: Recognise departments at a glance without losing my list order
    When I add a pasted list:
      """
      Milk x2
      Beef boerewors
      Sourdough bread
      Naartjies
      Washing powder
      Tinned tomatoes
      """
    Then I can tell these departments apart by their row backgrounds:
      | Item             | Department             |
      | Milk             | Dairy and chilled food |
      | Beef boerewors   | Meat and seafood       |
      | Sourdough bread  | Bakery                 |
      | Naartjies        | Fresh produce          |
      | Washing powder   | Laundry and cleaning   |
      | Tinned tomatoes  | Pantry                 |
    And "Milk" shows "🥛" and the note "x2"
    And the name field stays ready for typing
    When I tap the row for "Milk"
    And I tap "Undo"
    Then "Milk" is the first item to get
    And "Milk" has the "Dairy and chilled food" row gradient
    And the row for "Milk" is in view
    And no text field is focused

  Scenario: Keep my wording and recognise the products in a pasted list
    When I add a pasted list:
      """
      Strawberry jam
      Coconut yoghurt x2
      Frozen meat-free nuggets
      Coconut cream shampoo
      Coffee filters
      Omo Auto liquid
      """
    Then the items to get are "Strawberry jam, Coconut yoghurt, Frozen meat-free nuggets, Coconut cream shampoo, Coffee filters, Omo Auto liquid"
    And I can tell these departments apart by their row backgrounds:
      | Item                     | Department             |
      | Strawberry jam           | Pantry                 |
      | Coconut yoghurt          | Dairy and chilled food |
      | Frozen meat-free nuggets | Frozen food            |
      | Coconut cream shampoo    | Personal care          |
      | Coffee filters           | Other                  |
      | Omo Auto liquid          | Laundry and cleaning   |
    And "Coconut yoghurt" shows "🥣" and the note "x2"
    And the row for "Omo Auto liquid" is in view
    And the name field stays ready for typing
    When I tap the row for "Omo Auto liquid"
    And I tap "Undo"
    Then "Omo Auto liquid" has the "Laundry and cleaning" row gradient
    And the row for "Omo Auto liquid" is in view
    And no text field is focused

  Scenario: The department follows the name when I correct an item
    Given I have added "Milk"
    When I tap "Edit Milk"
    And I rename the item to "Spring onions"
    And I set the emoji to "🥛" and the note to "Two bunches"
    And I tap "Save changes"
    Then "Spring onions" has the "Fresh produce" row gradient
    And "Spring onions" shows "🥛" and the note "Two bunches"

  Scenario: Identify groceries and household supplies at a glance after pasting
    When I add a pasted list:
      """
      Vanilla ice cream
      Beef boerewors x2
      Canned chickpeas
      Garden potting mix
      """
    Then the name field stays ready for typing
    And "Vanilla ice cream" shows "🍦" with no note
    And "Beef boerewors" shows "🌭" and the note "x2"
    And "Canned chickpeas" shows "🫘" with no note
    And "Garden potting mix" shows "🪴" with no note
    When I enter "Dry ginger beer" and press Enter
    Then "Dry ginger beer" shows "🥤" with no note
    And the row for "Dry ginger beer" is in view
    And the name field stays ready for typing
    When I tap the row for "Dry ginger beer"
    And I tap "Undo"
    Then "Dry ginger beer" shows "🥤" with no note
    And the items to get are "Vanilla ice cream, Beef boerewors, Canned chickpeas, Garden potting mix, Dry ginger beer"
    And no text field is focused

  Scenario: Drag rows with one gesture and keep the order after a reload
    Given I have added "Apples, Bread, Milk, Rice, Eggs"
    When I tap the row for "Bread"
    And I tap the row for "Rice"
    And I drag "Apples" below "Eggs"
    And I drag "Rice" above "Bread"
    And I reload List app
    Then the items to get are "Milk, Eggs, Apples"
    And the completed items are "Rice, Bread"
    When I tap the row for "Rice"
    Then the items to get are "Milk, Rice, Eggs, Apples"
    And the completed items are "Bread"

  Scenario: A cancelled drag preserves the order, and the grip supports a keyboard
    Given I have added "Apples, Bread, Milk"
    When I cancel a drag of "Apples" below "Milk"
    Then the items to get are "Apples, Bread, Milk"
    When I press "ArrowUp" on the grip for "Milk"
    Then the items to get are "Apples, Milk, Bread"

  Scenario: A long drag scrolls the shopping list to reach more rows
    Given I have added 36 items
    When I drag the first item to the lower edge and hold
    Then the list scrolls and the first item was moved down

  Scenario: Add an item with its note from the entry field
    When I type "Milk x2" in the entry field
    And I tap "Item details"
    Then no text field is focused
    And the quantity or note field contains "x2"
    When I set the emoji to "🐄" and the note to "500 ml"
    And I add the item from its details
    Then "Milk" shows "🐄" and the note "500 ml"

  Scenario: Correct a buying condition in Item details before adding the item
    When I type "Cheese if on special" in the entry field
    And I tap "Item details"
    Then no text field is focused
    And the quantity or note field contains "if on special"
    When I set the emoji to "🧀" and the note to "if mature cheddar is on special"
    And I add the item from its details
    Then "Cheese" shows "🧀" and the note "if mature cheddar is on special"
    And the row for "Cheese" is in view
    And the name field stays ready for typing

  Scenario: Save a renamed item without dismissing the keyboard
    Given I have added "Milk"
    When I tap "Edit Milk"
    And the keyboard leaves little room for the editor
    And I continue typing " powder"
    Then the item name I'm editing is "Milk powder"
    And I can see both Save item and Close at the top right
    When I tap "Save item"
    Then the items to get are "Milk powder"

  Scenario: Start typing immediately after tapping Edit and discard a mistake
    Given I have added "Cream"
    When I tap "Edit Cream"
    And I continue typing " cheese"
    Then the item name I'm editing is "Cream cheese"
    When I close the panel
    Then the items to get are "Cream"

  Scenario: Edit the item, see the note, and delete it without ticking it off
    Given I have added "Cream, Bread"
    When I tap "Edit Cream"
    And I rename the item to "Milk"
    And I set the emoji to "🐄" and the note to "Only if on special"
    And I tap "Save changes"
    Then "Milk" shows "🐄" and the note "Only if on special"
    And the items to get are "Milk, Bread"
    When I tap "Edit Milk"
    And I tap "Delete item"
    Then the items to get are "Bread"
    When I enter "Milk" and press Enter
    Then "Milk" shows "🐄" with no note

  Scenario: Clear completed items and undo even after a reload
    Given I have added "Apples, Bread, Milk"
    When I tap the row for "Bread"
    Then Buy again is unavailable
    When I tap "List actions"
    And I tap "Clear completed"
    And I tap "Buy again"
    Then "Bread" is suggested
    When I reload List app
    And I tap "Undo"
    Then the completed items are "Bread"
    And the items to get are "Apples, Milk"
    And Undo offers "Ticked off Bread"
    When I tap the row for "Bread"
    Then the items to get are "Apples, Bread, Milk"
    When I tap "Edit Bread"
    And I tap "Delete item"
    Then Buy again is unavailable

  Scenario: Start a fresh list while keeping purchases for Buy again
    Given I have previously bought "Eggs"
    And I have added "Apples, Bread, Milk x2"
    When I tap the row for "Bread"
    And I tap "List actions"
    Then the "Clear entire list" button is fully on screen
    And no text field is focused
    When I tap "Clear entire list"
    Then the list is empty
    And the "Undo" button is focused and fully on screen
    And no text field is focused
    When I tap "Buy again"
    Then "Bread" is suggested
    And "Eggs" is suggested
    And "Apples" is not suggested
    And "Milk" is not suggested
    When I reload List app
    Then the list is empty
    When I tap "Undo"
    Then the items to get are "Apples, Milk"
    And the completed items are "Bread"
    And "Milk" shows "🥛" and the note "x2"
    And the "Undo" button is focused and fully on screen

  Scenario: Recover a long unticked list without losing my place
    Given I have added 36 items
    When I scroll partway down the shopping list
    Then the "List actions" button is fully on screen
    When I tap "List actions"
    And I close the panel
    Then the shopping list is at the same scroll position
    When I tap "List actions"
    And I tap "Clear entire list"
    Then the list is empty
    And Buy again is unavailable
    And the "Undo" button is focused and fully on screen
    When I reload List app
    And I tap "Undo"
    Then the shopping list is at the same scroll position
    And "Item 1" is the first item to get
    And no text field is focused

  Scenario: Correct an accidental tick without searching the completed section
    Given I have added 36 items
    When I tap the row for "Item 1"
    And I tap "Undo"
    Then "Item 1" is the first item to get
    And no text field is focused

  Scenario: Recover a deleted item with its details and position
    Given I have added "Bread, Milk, Rice"
    When I tap "Edit Milk"
    And I set the emoji to "🥛" and the note to "2 litres"
    And I tap "Save changes"
    And I tap "Edit Milk"
    And I tap "Delete item"
    And I tap "Undo"
    Then the items to get are "Bread, Milk, Rice"
    And "Milk" shows "🥛" and the note "2 litres"

  Scenario: Add items from the on-screen keyboard and keep typing
    Given I have added 36 items
    When I type "Cinnamon" in the entry field
    And I tap Enter on the on-screen keyboard
    Then the row for "Cinnamon" is in view
    And the name field stays ready for typing
    When I tap Enter on the on-screen keyboard
    Then the name field stays ready for typing
    When I type "Ginger" in the entry field
    And I tap Enter on the on-screen keyboard
    Then the row for "Ginger" is in view
    And the name field stays ready for typing

  Scenario: Use Shift+Enter to prepare several items before adding them
    When I type "Cinnamon" in the entry field
    And I press Shift+Enter in the entry field
    Then the list is empty
    When I continue typing "Ginger"
    And I tap "Add item"
    Then the items to get are "Cinnamon, Ginger"
