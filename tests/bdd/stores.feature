Feature: Managing shops
  Background:
    Given List app is open

  Scenario: Visit the project on GitHub without losing my list
    Given I have added "Milk"
    When I open the shop picker
    Then no text field is focused
    When I follow the GitHub link
    Then the project opens in a new tab
    When I close the panel
    Then the items to get are "Milk"

  Scenario: Recognise my shop by its header when switching lists
    Given I remember the current shop's header gradient
    When I create the shop "Corner Market and Deli"
    And I have added "Bread"
    Then the shop has a different header gradient
    And the shop selector and "1 item left" are fully on screen
    When I select the shop "Groceries"
    And I reload List app
    Then the shop has its original header gradient

  Scenario: Start typing a new shop name as soon as I open Manage shop
    When I open the shop picker
    And I tap "Manage Groceries"
    And I continue typing " Downtown"
    Then the shop name I'm editing is "Groceries Downtown"
    When I tap "Save changes"
    And I close the panel
    Then the "Groceries Downtown" list is selected

  Scenario: Create, rename, select, and delete independent shops
    Given I have added "Milk"
    When I create the shop "Market"
    Then the "Market" list is selected
    And the list is empty
    When I add a pasted list:
      """
      Apples
      Rice
      """
    And I open the shop picker
    And I tap "Manage Market"
    And I name the shop "Corner Market"
    And I tap "Save changes"
    And I close the panel
    And I reload List app
    Then the "Corner Market" list is selected
    And the items to get are "Apples, Rice"
    When I select the shop "Groceries"
    Then the items to get are "Milk"
    When I open the shop picker
    And I tap "Manage Corner Market"
    And I tap "Delete shop"
    And I tap "Delete shop"
    Then the shop picker omits "Corner Market"
    When I close the panel
    Then the "Groceries" list is selected
    And the items to get are "Milk"

  Scenario: Return to the same place after backgrounding, switching shops, or reloading
    Given I have added 36 items
    And I create the shop "Market"
    And I select the shop "Groceries"
    When I scroll partway down the shopping list
    And I suspend and resume List app
    Then the shopping list is at the same scroll position
    When I select the shop "Market"
    And I select the shop "Groceries"
    Then the shopping list is at the same scroll position
    When I reload List app
    Then the shopping list is at the same scroll position

  Scenario: Clear the current shop without affecting another shop's list
    Given I have added "Milk"
    When I create the shop "Market"
    And I have added "Apples, Rice"
    And I tap "List actions"
    And I tap "Clear entire list"
    Then the "Market" list is selected
    And the list is empty
    When I select the shop "Groceries"
    Then the items to get are "Milk"
    When I select the shop "Market"
    And I tap "Undo"
    Then the items to get are "Apples, Rice"
