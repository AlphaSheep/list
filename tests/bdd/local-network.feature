Feature: Shopping over a local network
  Background:
    Given List app is open over local network HTTP

  Scenario: Add an item by tapping Add and keep typing
    When I enter "Milk" and tap Add
    Then the row for "Milk" is in view
    And the name field stays ready for typing
    When I type "Bread" in the entry field
    And I tap Enter on the on-screen keyboard
    Then the row for "Bread" is in view
    And the name field stays ready for typing
    When I reload List app
    Then the items to get are "Milk, Bread"

  Scenario: Create a shop and return to the original list
    When I create the shop "Market"
    Then the "Market" list is selected
    And the list is empty
    And no text field is focused
    When I reload List app
    Then the "Market" list is selected
    When I select the shop "Groceries"
    Then the "Groceries" list is selected
