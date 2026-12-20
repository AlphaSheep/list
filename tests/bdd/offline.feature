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

  Scenario: Finish my draft and apply a downloaded update from inside the app
    Given I have the original List app open
    And I have previously bought "Apples"
    And I have added "Milk"
    When I start typing "Bread"
    And a complete update is available
    Then the page title and manifest both show "List"
    And the items to get are "Milk"
    And the name field still contains "Bread" and has focus
    And the app update button is hidden
    When I tap "Add item"
    Then the "Update app" button is fully on screen
    And the name field stays ready for typing
    When I go offline
    And I tap "Update app"
    Then the page title and manifest both show "List Plus"
    And the items to get are "Milk, Bread"
    And no text field is focused
    When I tap "Buy again"
    Then "Apples" is suggested

  Scenario: Apply an update without losing my place in a long list
    Given I have the original List app open
    And I have added 30 items
    When I scroll partway down the shopping list
    And a complete update is available
    Then the shopping list is at the same scroll position
    When I tap "Update app"
    Then the page title and manifest both show "List Plus"
    And the shopping list is at the same scroll position

  Scenario: Keep shopping offline if an update cannot finish
    Given I have the original List app open
    And I have added "Milk"
    When an update is missing an app icon
    Then the app update button is hidden
    When I go offline and reopen List app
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
