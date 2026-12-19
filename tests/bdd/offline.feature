Feature: The installed app works in the supermarket
  Scenario: The cached app can launch offline and save changes
    Given List app is open
    And I have added "Milk, Apples"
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

  Scenario: Reopen my list when the host still serves a page from the previous release
    Given the host still serves an outdated copy of the app page
    And List app is open
    And I have added "Milk"
    And the offline app shell is ready
    When I go offline and reopen List app
    Then the items to get are "Milk"
    And the add field is at the bottom of the screen

  Scenario: Keep my list and past purchases when I reopen the updated app offline
    Given I have the original List app open
    And I have previously bought "Apples"
    And I have added "Milk"
    When a complete update is available
    Then the page title and manifest both show "List"
    And the items to get are "Milk"
    When I go offline and reopen List app
    Then the page title and manifest both show "List Plus"
    And the items to get are "Milk"
    And no text field is focused
    When I tap "Buy again"
    Then "Apples" is suggested

  Scenario: Keep shopping offline if an update cannot finish
    Given I have the original List app open
    And I have added "Milk"
    When an update is missing an app icon
    And I go offline and reopen List app
    Then the page title and manifest both show "List"
    And the install manifest and app icons load
    And the items to get are "Milk"
    When I tap the row for "Milk"
    Then the completed items are "Milk"

  Scenario: The rendered layout supports narrow screens and system themes
    Given List app is open
    And I have added "Milk, Bread, Rice, Apples"
    When I tap "Edit Milk"
    And I set the emoji to "🥛" and the note to "Only if on special"
    And I tap "Save changes"
    And I tap the row for "Apples"
    Then the mobile layout has readable, tappable rows and controls in both themes
    And the install manifest leaves the navigation bar color to the device
