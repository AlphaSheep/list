Feature: Searching previous purchases
  Background:
    Given List app is open

  Scenario: Get matching suggestions and add a purchase with one tap
    Given I have added "Milk, Bread"
    When I tap "Edit Milk"
    And I set the emoji to "🐄" and the note to "×2"
    And I tap "Save changes"
    And I tap the row for "Milk"
    And I tap the row for "Bread"
    And I tap "Clear completed items"
    And I tap "Buy again"
    Then "Milk" is suggested
    And "Bread" is suggested
    And no text field is focused
    When I type "mi" in the entry field
    Then "Milk" is suggested
    And "Bread" is not suggested
    When I erase the query
    And I tap "Buy again"
    And I tap the suggestion "Milk"
    Then no text field is focused
    And "Milk" is not suggested
    Then "Milk" shows "🐄" with no note
    When I create the shop "Market"
    Then Buy again is unavailable

  Scenario: Find a previous purchase by typing some of its letters in order
    Given I have previously bought "Chicken"
    When I type "hikn" in the entry field
    Then "Chicken" is suggested
    When I type "hkin" in the entry field
    Then "Chicken" is not suggested
    When I type "hikkn" in the entry field
    Then "Chicken" is not suggested

  Scenario: Show closer matches first when searching previous purchases
    Given I have previously bought "Mini leeks, Coconut milk, Milk chocolate, Milk"
    When I type "milk" in the entry field
    Then the matching purchases in order are "Milk, Milk chocolate, Coconut milk, Mini leeks"

  Scenario Outline: Keep a typed count when selecting a matching purchase
    Given I have previously bought "Milk"
    When I type "<entry>" in the entry field
    Then "Milk" is suggested
    When I tap the suggestion "Milk"
    Then "Milk" shows "🥛" and the note "<count>"
    And the name field stays ready for typing

    Examples:
      | entry | count |
      | mi x4 | x4    |
      | 4x mi | 4x    |

  Scenario: Keep the requested amount and condition when choosing a familiar purchase
    Given I have previously bought "Milk"
    When I type "1l mi if on special" in the entry field
    Then "Milk" is suggested
    When I tap the suggestion "Milk"
    Then "Milk" shows "🥛" and the note "1l if on special"
    And the name field stays ready for typing

  Scenario: Mix a familiar purchase and a new item in one typing session
    Given I have previously bought "Milk"
    When I type "mi" in the entry field
    And I tap the suggestion "Milk"
    Then the name field stays ready for typing
    When I enter "Coriander" and press Enter
    Then the items to get are "Milk, Coriander"
