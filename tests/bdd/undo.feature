Feature: Undo recent shopping actions
  Background:
    Given List app is open

  Scenario: Correct several mistakes in the reverse order I made them
    Given I have added "Bread, Cheese 500g, Milk"
    When I tap the row for "Bread"
    And I swipe "Cheese" to the left
    And I tap the row for "Milk"
    And I reload List app
    Then Undo offers "Ticked off Milk"
    And the "Undo" button is fully on screen
    When I tap "Undo"
    Then the items to get are "Milk"
    And the completed items are "Bread"
    And Undo offers "Deleted Cheese"
    And the "Undo" button is focused and fully on screen
    When I tap "Undo"
    Then the items to get are "Cheese, Milk"
    And "Cheese" shows "🧀" and the note "500g"
    And Undo offers "Ticked off Bread"
    And no text field is focused
    When I tap "Undo"
    Then the items to get are "Bread, Cheese, Milk"
    And all 3 items are still to get

  Scenario: Undo only the last ten shopping actions
    Given I have added 11 items
    When I tick off the first 11 numbered items
    And I tap Undo 10 times
    Then the completed items are "Item 1"
    And "Item 2" is the first item to get
    And Undo is unavailable
    And the row for "Item 2" is focused and fully on screen
    And no text field is focused

  Scenario: Back out of reordering, editing, and adding a pasted list
    Given I have added "Bread, Milk"
    When I add a pasted list:
      """
      Apples
      Rice
      """
    And I tap "Edit Milk"
    And I rename the item to "Cream"
    And I tap "Save changes"
    And I press "ArrowUp" on the grip for "Cream"
    Then the items to get are "Cream, Bread, Apples, Rice"
    When I tap "Undo"
    Then the items to get are "Bread, Cream, Apples, Rice"
    When I tap "Undo"
    Then the items to get are "Bread, Milk, Apples, Rice"
    When I tap "Undo"
    Then the items to get are "Bread, Milk"

  Scenario: Step back through changes on both sides of a move
    Given I have added "Bread, Milk"
    And I create the shop "Market"
    And I have added "Milk x3"
    And I select the shop "Groceries"
    When I tap "Actions for Milk"
    And I tap "Move to another shop"
    And I tap "Market"
    And I tap "Combine"
    And I select the shop "Market"
    And I tap the row for "Milk"
    And I tap "Undo"
    Then "Milk" shows "🥛" and the note "x4"
    And Undo offers "Groceries · Moved Milk to Market"
    When I tap "Undo"
    Then "Milk" shows "🥛" and the note "x3"
    When I select the shop "Groceries"
    Then the items to get are "Bread, Milk"
