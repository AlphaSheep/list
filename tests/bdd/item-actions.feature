Feature: Deciding where and when to buy an item
  Background:
    Given List app is open

  Scenario: Move an item to the shop where I plan to buy it
    Given I have added "Bread, Milk x2, Rice"
    And I create the shop "Market"
    And I have added "Eggs"
    And I select the shop "Groceries"
    When I swipe "Milk" to the right
    Then the "Move to another shop" button is fully on screen
    And no text field is focused
    When I tap "Move to another shop"
    And I tap "Market"
    Then the "Groceries" list is selected
    And the items to get are "Bread, Rice"
    And the "Undo" button is focused and fully on screen
    When I select the shop "Market"
    And I reload List app
    Then the items to get are "Eggs, Milk"
    And "Milk" shows "🥛" and the note "x2"

  Scenario: Undo a move from the item menu before continuing to shop
    Given I have added "Bread, Milk, Rice"
    And I create the shop "Market"
    And I have added "Milk x3"
    And I select the shop "Groceries"
    When I press Enter on the item actions for "Milk"
    And I close the panel
    Then the "Actions for Milk" button is focused and fully on screen
    When I tap "Actions for Milk"
    And I tap "Move to another shop"
    And I tap "Market"
    And I tap "Combine"
    And I tap "Undo"
    Then the items to get are "Bread, Milk, Rice"
    And no text field is focused
    When I select the shop "Market"
    Then the items to get are "Milk"
    And "Milk" shows "🥛" and the note "x3"

  Scenario: Create a destination without leaving the list I am shopping
    Given I have added "Apples, Bread"
    When I tap "Actions for Bread"
    And I tap "Move to another shop"
    And I tap "New shop"
    And I name the shop "Bakery"
    And I tap "Create shop"
    Then the "Groceries" list is selected
    And the items to get are "Apples"
    When I select the shop "Bakery"
    Then the items to get are "Bread"

  Scenario: Put an item aside and find it when I start a fresh list
    Given I have added "Bread, Milk 2l"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    Then the items to get are "Bread"
    And the Next time reminder is hidden
    And Buy again is unavailable
    And the "Undo" button is focused and fully on screen
    When I tap "List actions"
    And I tap "Clear entire list"
    Then the list is empty
    And the "Next time (1)" reminder is directly above the add-item box
    When I reload List app
    Then the "Next time (1)" reminder is directly above the add-item box
    When I tap "Next time (1)"
    Then no text field is focused
    When I tap "Add Milk back to the list"
    Then the Next time panel is empty
    When I close the panel
    Then the items to get are "Milk"
    And the Next time reminder is hidden
    And "Milk" shows "🥛" and the note "2l"
    And no text field is focused
    When I tap "Undo"
    Then the list is empty
    And the "Next time (1)" button is fully on screen
    And the "Undo" button is focused and fully on screen

  Scenario: See the reminder only until I add the first item to a fresh list
    Given I have added "Bread, Milk"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap the row for "Bread"
    Then the completed items are "Bread"
    And the Next time reminder is hidden
    When I tap "Clear completed items"
    Then the "Next time (1)" reminder is directly above the add-item box
    When I enter "Eggs" and press Enter
    Then the items to get are "Eggs"
    And the Next time reminder is hidden
    And the name field stays ready for typing
    When I tap "List actions"
    And I tap "Next time"
    And I tap "Add Milk back to the list"
    And I close the panel
    Then the items to get are "Eggs, Milk"
    And the Next time reminder is hidden

  Scenario: Change my mind immediately after putting an item aside
    Given I have added "Bread, Milk, Rice"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap "Undo"
    Then the items to get are "Bread, Milk, Rice"
    And no text field is focused

  Scenario: Quickly delete an item and recover it if I change my mind
    Given I have added "Bread, Milk x2, Rice"
    When I swipe "Milk" to the left
    Then the items to get are "Bread, Rice"
    And the "Undo" button is focused and fully on screen
    And no text field is focused
    When I tap "Undo"
    Then the items to get are "Bread, Milk, Rice"
    And "Milk" shows "🥛" and the note "x2"
    When I tap "Actions for Milk"
    And I tap "Delete item"
    And I reload List app
    Then the items to get are "Bread, Rice"
    And Buy again is unavailable

  Scenario: A partial swipe, cancelled swipe, or scroll leaves my items alone
    Given I have added 36 items
    When I make a short left swipe on "Item 2"
    And I cancel a left swipe on "Item 3"
    And I scroll down by swiping over "Item 4"
    Then "Item 1" is the first item to get
    And all 36 items are still to get
    When I tap the row for "Item 2"
    Then the completed items are "Item 2"
