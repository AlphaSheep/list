Feature: Adding something already on my list
  Background:
    Given List app is open

  Scenario: Add more of an item I still need and undo if I change my mind
    Given I have added "Bread, Milk x2, Eggs"
    When I enter "milk x3" and press Enter
    Then for "Milk" I can choose between "2 on your list" and "5 in total"
    And the "Keep as is" button is focused and fully on screen
    And the "Add 3 more" button is fully on screen
    And no text field is focused
    When I tap the amount "5 in total"
    Then the items to get are "Bread, Milk, Eggs"
    And "Milk" shows "🥛" and the note "x5"
    And the row for "Milk" is in view
    And the name field stays ready for typing
    When I tap "Undo"
    Then "Milk" shows "🥛" and the note "x2"
    And no text field is focused

  Scenario: Skip an item I entered by mistake and keep typing
    Given I have added "Milk"
    When I enter "Milk" and tap Add
    Then for "Milk" I can choose between "1 on your list" and "2 in total"
    When I tap the amount "1 on your list"
    Then the items to get are "Milk"
    And "Milk" shows "🥛" with no note
    And the name field stays ready for typing
    When I enter "Bread" and press Enter
    Then the items to get are "Milk, Bread"

  Scenario: Decide which repetitions to keep in a pasted list
    Given I have added "Milk if available"
    When I add a pasted list:
      """
      Bread
      milk
      Bread
      Eggs
      """
    Then for "Milk" I can choose between "1 if available on your list" and "2 if available in total"
    When I tap "Add 1 more"
    Then for "Bread" I can choose between "1 on your list" and "2 in total"
    When I tap "Keep as is"
    Then the items to get are "Milk, Bread, Eggs"
    And "Bread" shows "🍞" with no note
    And the name field stays ready for typing
    When I reload List app
    Then "Milk" shows "🥛" and the note "x2 if available"
    And the items to get are "Milk, Bread, Eggs"

  Scenario: Keep my list unchanged and return to my draft when I dismiss the choice
    Given I have added "Milk"
    When I add a pasted list:
      """
      Bread
      Milk
      """
    And I dismiss the duplicate choice with Escape
    Then the items to get are "Milk"
    And my pasted draft is ready to edit:
      """
      Bread
      Milk
      """

  Scenario: Add more of an item I had already ticked off
    Given I have added "Milk"
    When I tap the row for "Milk"
    And I enter "Milk" and press Enter
    Then for "Milk" I can choose between "1 already ticked off" and "2 to buy"
    When I tap "Add 1 more"
    Then the items to get are "Milk"
    And "Milk" shows "🥛" and the note "x2"
    When I tap "Undo"
    Then the completed items are "Milk"
    And "Milk" shows "🥛" with no note

  Scenario: Review the amount I entered in Item details before adding it again
    Given I have added "Milk 500ml"
    When I type "Milk" in the entry field
    And I tap "Item details"
    And I set the emoji to "🐄" and the note to "1 L if available"
    And I add the item from its details
    Then for "Milk" I can choose between "500ml on your list" and "500ml + 1 L if available in total"
    When I dismiss the duplicate choice with Escape
    Then the quantity or note field contains "1 L if available"
    When I add the item from its details
    And I tap "Add more"
    Then the items to get are "Milk"
    And "Milk" shows "🥛" and the note "500ml + 1 L if available"
    And the name field stays ready for typing
