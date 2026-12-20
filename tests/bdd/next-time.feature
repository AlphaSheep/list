Feature: Managing items saved for next time
  Background:
    Given List app is open

  Scenario: Add several items back and return to Next time from the list menu
    Given I have added "Bread, Milk, Rice"
    When I tap "Actions for Bread"
    And I tap "Save for next time"
    And I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap "Actions for Rice"
    And I tap "Save for next time"
    And I tap "Next time (3)"
    And I tap "Add Bread back to the list"
    Then the items saved for next time are "Milk, Rice"
    And the "Add Milk back to the list" button is focused and fully on screen
    When I close the panel
    Then the items to get are "Bread"
    And the Next time reminder is hidden
    And the "List actions" button is focused and fully on screen
    When I tap "List actions"
    And I tap "Next time"
    And I tap "Add Milk back to the list"
    And I tap "Add Rice back to the list"
    Then the Next time panel is empty
    And no text field is focused
    When I undo in the Next time panel
    Then the items saved for next time are "Rice"
    And the "Add Rice back to the list" button is focused and fully on screen
    When I undo in the Next time panel
    Then the items saved for next time are "Milk, Rice"
    And the "Add Milk back to the list" button is focused and fully on screen
    When I close the panel
    Then the items to get are "Bread"

  Scenario: Swipe a Next time item onto another shop's shopping list
    Given I create the shop "Market"
    And I select the shop "Groceries"
    And I have added "Bread, Milk x2"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap "List actions"
    And I tap "Next time"
    And I swipe "Milk" to the right
    And I tap "Move to another shop"
    And I tap "Market"
    Then the Next time panel is empty
    And Undo is focused and fully on screen in Next time
    When I undo in the Next time panel
    Then the items saved for next time are "Milk"
    And the "Add Milk back to the list" button is focused and fully on screen
    When I tap "Actions for Milk"
    And I tap "Move to another shop"
    And I tap "Market"
    Then the Next time panel is empty
    When I close the panel
    Then the items to get are "Bread"
    When I select the shop "Market"
    And I reload List app
    Then the items to get are "Milk"
    And "Milk" shows "🥛" and the note "x2"

  Scenario: Delete an item from Next time and recover an accidental swipe
    Given I have added "Bread, Milk x2"
    When I tap "Actions for Bread"
    And I tap "Save for next time"
    And I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap "Next time (2)"
    And I swipe "Milk" to the left
    Then the items saved for next time are "Bread"
    And the "Add Bread back to the list" button is focused and fully on screen
    And no text field is focused
    When I undo in the Next time panel
    Then the items saved for next time are "Bread, Milk"
    When I tap "Actions for Milk"
    And I tap "Delete item"
    Then the items saved for next time are "Bread"
    When I swipe "Bread" to the left
    Then the Next time panel is empty
    And Undo is focused and fully on screen in Next time
    When I undo in the Next time panel
    And I reload List app
    And I tap "Next time (1)"
    Then the items saved for next time are "Bread"

  Scenario: Decide whether to combine an item I already added to the active list
    Given I have added "Milk x2"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    And I enter "milk x3" and press Enter
    And I tap "List actions"
    And I tap "Next time"
    And I tap "Add Milk back to the list"
    And I tap "Cancel"
    Then the items saved for next time are "Milk"
    When I tap "Add Milk back to the list"
    And I tap the amount "5 in total"
    Then the Next time panel is empty
    When I close the panel
    Then the items to get are "milk"
    And "milk" shows "🥛" and the note "x5"
    And the "Undo" button is fully on screen
    When I tap "Undo"
    Then "milk" shows "🥛" and the note "x3"
    When I tap "List actions"
    And I tap "Next time"
    Then the items saved for next time are "Milk"

  Scenario: Combine a Next time item with an item on another shop's active list
    Given I have added "Milk 500ml"
    When I tap "Actions for Milk"
    And I tap "Save for next time"
    And I enter "Milk 1l if available" and press Enter
    And I tap "Actions for Milk"
    And I tap "Save for next time"
    And I tap "Combine"
    Then the "Next time (1)" button is fully on screen
    When I create the shop "Market"
    And I have added "Milk 500ml, Eggs"
    And I tap "Actions for Eggs"
    And I tap "Save for next time"
    And I select the shop "Groceries"
    And I tap "Next time (1)"
    And I tap "Actions for Milk"
    And I tap "Move to another shop"
    And I tap "Market"
    And I tap "Combine"
    Then the Next time panel is empty
    When I close the panel
    And I select the shop "Market"
    Then the items to get are "Milk"
    And "Milk" shows "🥛" and the note "x2 500ml + 1l if available"
    When I tap "List actions"
    And I tap "Next time"
    Then the items saved for next time are "Eggs"
