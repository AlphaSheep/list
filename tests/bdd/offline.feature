Feature: The installed app works in the supermarket
  Background:
    Given List app is open

  Scenario: The cached app can launch offline and save changes
    Given I have added "Milk, Apples"
    And the offline app shell is ready
    When I go offline and reopen List app
    Then the "Groceries" list is selected
    And the items to get are "Milk, Apples"
    And the install manifest and app icons load
    When I tap the row for "Milk"
    And I tap "Clear completed items"
    And I tap "Buy again"
    And I tap the suggestion "Milk"
    And I reload List app
    Then the items to get are "Apples, Milk"
    And no text field is focused

  Scenario: The rendered layout supports narrow screens and system themes
    Given I have added "Milk, Bread, Rice, Apples"
    When I tap "Edit Milk"
    And I set the emoji to "🥛" and the note to "Only if on special"
    And I tap "Save changes"
    And I tap the row for "Apples"
    Then the mobile layout has readable, tappable rows and controls in both themes
