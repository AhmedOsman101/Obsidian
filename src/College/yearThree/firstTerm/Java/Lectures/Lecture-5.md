---
title: Lecture 5
prev:
  text: "Lecture 4"
  link: "/College/yearThree/firstTerm/Java/Lectures/Lecture-4"
next: false
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Java II - Lecture 5: GUI Basics with JavaFX

## Lecture Map

| Part   | Topic                                                                                                                       | Slides |
| ------ | --------------------------------------------------------------------------------------------------------------------------- | ------ |
| Part 1 | **First JavaFX program** — AWT -> Swing -> JavaFX, `Application`, `start`, `launch`, Stage/Scene/Node                       | 4–9    |
| Part 2 | **Nodes and properties** — panes, groups, UI controls, shapes, coordinates, binding, style/rotate, Color, Font, Image       | 10–21  |
| Part 3 | **Layout panes and shapes** — StackPane, FlowPane, GridPane, BorderPane, HBox, VBox; Text, Line, Rectangle, Circle, Ellipse | 22–29  |
| Part 4 | **Making the GUI respond** — Label, Button, TextField; events, sources, handlers; lambdas; mouse events                     | 30–38  |

Reference: Liang, _Introduction to Java Programming and Data Structures_ (12th ed., 2022), Chapter 14; §15.1–15.3, §15.6, §15.8; §16.2, 16.3, 16.6.

Each part ends with a short check (Predict / Find the Error / Quiz).

## Part 1 — Your First JavaFX Program

### Console vs. GUI Program

A **console program** reads from `System.in`/`Scanner` and writes to `System.out`; your code decides what happens next. A **GUI** (graphical user interface) lets the **user** decide (click, type, drag) and your code responds — this is **event-driven programming** (Part 4). Liang §16.1: "A graphical user interface (GUI) makes a program user-friendly and easy to use."

```java
Scanner input = new Scanner(System.in);
System.out.print("Name: ");
String name = input.nextLine();
System.out.println("Welcome to Java II, " + name + "!");
// Console run: Name: Mona / Welcome to Java II, Mona!
```

### JavaFX vs. Swing and AWT

Liang §14.2 Key Point: "Swing and AWT are replaced by the JavaFX platform for developing rich GUI applications."

| Library                            | Package       | Notes                                                                                                                    |
| ---------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **AWT** (Abstract Windows Toolkit) | `java.awt`    | First GUI library bundled with Java; fine for simple GUIs, not comprehensive projects; prone to platform-specific bugs   |
| **Swing**                          | `javax.swing` | Replaced AWT components; painted directly on canvases in Java code; depends less on the platform; no further enhancement |
| **JavaFX**                         | `javafx.*`    | Modern platform: rich GUI apps, multitouch, built-in 2D, 3D, animation, video, audio                                     |

**Why this course teaches JavaFX:** much simpler for new Java programmers; better pedagogical tool for demonstrating OOP than Swing; Swing is essentially dead (no further enhancement).

### Setting Up JavaFX (JDK 11 and Later)

Since JDK 11, JavaFX is a **separate module** — not inside the JDK, so it must be added to the project.

1. Download the JavaFX SDK from `openjfx.io` — match your JDK version and OS; unzip e.g. `C:\javafx-sdk\`.
2. Compile with the module (bash example uses the Linux path):

```bash
javac --module-path /opt/javafx-sdk/lib --add-modules javafx.controls MyJavaFX.java
java  --module-path /opt/javafx-sdk/lib --add-modules javafx.controls MyJavaFX
```

3. Run with the same two options.
4. In an IDE: add the `lib` folder as a library and put the same two options in the run configuration's **VM options**.

> [!WARNING]
> Error `package javafx.application does not exist` means the JavaFX module was not added.

### Basic Structure of a JavaFX Program

```java
import javafx.application.Application;
import javafx.scene.Scene;
import javafx.scene.control.Button;
import javafx.stage.Stage;

public class MyJavaFX extends Application {
  @Override // Override the start method in the Application class
  public void start(Stage primaryStage) {
    Button btOK = new Button("OK");
    Scene scene = new Scene(btOK, 200, 250);
    primaryStage.setTitle("MyJavaFX");
    primaryStage.setScene(scene);
    primaryStage.show();
  }
  public static void main(String[] args) {
    Application.launch(args);
  }
}
```

Every JavaFX program is defined in a class that **extends `javafx.application.Application`** and **overrides `start(Stage)`**. Here the button fills the whole scene because it is the scene's only node (fixed with panes in Part 2).

### Stage, Scene, and Nodes: A Theater

Think of the **stage** as the platform supporting **scenes**, and **nodes** as the actors performing in the scenes.

| Element   | Meaning                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| **Stage** | A window; a primary stage is automatically created by the JVM when the application is launched               |
| **Scene** | The content inside the window; `new Scene(node, width, height)` places the node and gives its size in pixels |
| **Node**  | A visual component: a shape, an image view, a UI control, a group, or a pane                                 |

`primaryStage.setScene(scene);` then `primaryStage.show();`.

**Predict the output — what runs first?**

```java
public class Test extends Application {
  public Test() { System.out.println("Test constructor is invoked"); }
  @Override
  public void start(Stage primaryStage) { System.out.println("start method is invoked"); }
  public static void main(String[] args) {
    System.out.println("launch application");
    Application.launch(args);
  }
}
```

```text
launch application
Test constructor is invoked
start method is invoked
```

After a JavaFX application is launched, the JVM constructs an instance of the class using its **no-arg constructor** and then invokes `start`. Order: `main()` -> `launch(args)` -> `new Test()` -> `start(primaryStage)`.

## Part 2 — Nodes and Their Properties

### Panes, Groups, UI Controls, and Shapes

Liang §14.10: "Panes, Groups, UI controls, and shapes are subtypes of Node."

| Term           | Meaning                                                                                        | Examples                      |
| -------------- | ---------------------------------------------------------------------------------------------- | ----------------------------- |
| **Pane**       | Container class that automatically lays out nodes in a desired location and size               | StackPane, FlowPane, GridPane |
| **Node**       | Visual component: shape, image view, UI control, group, or pane                                | any of these                  |
| **Shape**      | Text, line, circle, ellipse, rectangle, arc, polygon, polyline, …                              | Circle, Line, Text            |
| **UI control** | Label, button, check box, radio button, text field, text area, …                               | Button, Label, TextField      |
| **Group**      | Container grouping a collection of nodes; transformations or effects apply to all its children | Group                         |

You place nodes inside a pane, then place the pane into a scene.

**The Node hierarchy:**

```mermaid
flowchart TD
    Node --> Parent
    Node --> Shape
    Node --> ImageView
    Parent --> Pane
    Parent --> Group
    Parent --> Control
    Pane --> P1["StackPane · FlowPane · GridPane · BorderPane · HBox · VBox"]
    Control --> C1["Label · Button · TextField · CheckBox"]
    Shape --> S1["Text · Line · Rectangle · Circle · Ellipse · Arc · Polygon · Polyline"]
```

A **Scene** contains one `Parent` (root): a Pane, Group, or Control.

> [!WARNING] Scene vs. container rules
>
> - A Scene can contain a **Control, Group, or Pane — not a Shape or ImageView**.
> - A Pane or a Group can contain **any subtype of Node**.

### Placing a Button in a Pane

```java
StackPane pane = new StackPane();
pane.getChildren().add(new Button("OK"));
Scene scene = new Scene(pane, 200, 50);
primaryStage.setTitle("Button in a pane");
primaryStage.setScene(scene);
primaryStage.show();
```

`getChildren()` returns an **ObservableList**, which behaves like an `ArrayList` (`add(node)`, `addAll(node1, node2, …)`). A **StackPane** places nodes in the **center**, on top of each other. Shortcut: `new StackPane(new Button("OK"))`. The button now has its preferred size and is centered.

### Displaying a Circle

```java
Circle circle = new Circle();
circle.setCenterX(100); circle.setCenterY(100);
circle.setRadius(50);
circle.setStroke(Color.BLACK);   // outline color
circle.setFill(Color.WHITE);     // interior color
Pane pane = new Pane();
pane.getChildren().add(circle);
Scene scene = new Scene(pane, 200, 200);
primaryStage.setTitle("ShowCircle");
primaryStage.setScene(scene);
primaryStage.show();
```

Graphics units are **pixels**; the scene is 200 × 200, so (100, 100) is its center.

### The Java Coordinate System

**(0, 0) is the upper-left corner; x increases to the right and y increases downward** (pixels). Conventional math coordinates put (0, 0) elsewhere with y upward.

Checkpoint in a 200 × 200 pane: (180, 20) is near the **top-right** corner; (20, 180) is near the **bottom-left**; (50, 0) is on the **top edge**, 50 pixels from the left.

### Property Binding

Liang §14.5 Key Point: "You can bind a target object to a source object. A change in the source object will be automatically reflected in the target object."

```java
Circle circle = new Circle(50);
circle.centerXProperty().bind(pane.widthProperty().divide(2));   // target.bind(source)
circle.centerYProperty().bind(pane.heightProperty().divide(2));
```

Without binding, resizing the window leaves the circle off-center; with binding, it stays centered.

| Method          | For `centerX` in `Circle` | Returns          |
| --------------- | ------------------------- | ---------------- |
| value getter    | `getCenterX()`            | `double`         |
| value setter    | `setCenterX(double)`      | `void`           |
| property getter | `centerXProperty()`       | `DoubleProperty` |

Property getter rule: **property name + `Property`**.

```java
DoubleProperty d1 = new SimpleDoubleProperty(1);
DoubleProperty d2 = new SimpleDoubleProperty(2);
d1.bind(d2);
System.out.println("d1 is " + d1.getValue() + " and d2 is " + d2.getValue());
d2.setValue(70.2);
System.out.println("d1 is " + d1.getValue() + " and d2 is " + d2.getValue());
// Output:
// d1 is 2.0 and d2 is 2.0
// d1 is 70.2 and d2 is 70.2
```

- **Unidirectional binding:** `d1.bind(d2)` — `d1` follows `d2`.
- **Bidirectional binding:** `d1.bindBidirectional(d2)` — a change in either one is reflected in the other.

### style and rotate

```java
StackPane pane = new StackPane();
Button btOK = new Button("OK");
btOK.setStyle("-fx-border-color: blue;");
pane.getChildren().add(btOK);
pane.setRotate(45);   // 45 degrees clockwise
pane.setStyle("-fx-border-color: red; -fx-background-color: lightgray;");
Scene scene = new Scene(pane, 200, 250);
```

- `style`: JavaFX CSS with prefix `-fx-`, syntax `styleName:value`, separated by `;`. `circle.setStyle("-fx-stroke: black; -fx-fill: red;")` equals `setStroke(Color.BLACK)` + `setFill(Color.RED)`.
- `rotate`: angle in degrees; **positive = clockwise**. Rotating a pane rotates all its nodes.
- Also for every node: `contains(x, y)`, `setScaleX(s)`, `setScaleY(s)`.

> [!NOTE]
> A misspelled style (e.g. `-fx-colour`) compiles and runs but is silently ignored.

### The Color Class

Liang §14.7: "The Color class can be used to create colors." `javafx.scene.paint.Color` is a concrete subclass of `Paint`.

```java
// RGBA: red, green, blue, opacity — each 0.0 to 1.0
Color c1 = new Color(0.25, 0.14, 0.333, 0.51);
Color c2 = Color.color(1.0, 0.5, 0.0);     // opaque
Color c3 = Color.rgb(31, 73, 124);         // 0 to 255
Color c4 = Color.rgb(255, 0, 0, 0.3);      // 30% opaque
circle.setFill(Color.RED);                 // a constant
Color c5 = c3.brighter();                  // a NEW Color
```

**Opacity (alpha)** defines transparency: 0.0 completely transparent, 1.0 completely opaque — the **RGBA** model. Standard constants: `BLACK`, `BLUE`, `GRAY`, `GREEN`, `NAVY`, `ORANGE`, `RED`, `WHITE`, `YELLOW`, … The Color class is **immutable**: `brighter()` and `darker()` return a new `Color`; the original does not change.

### The Font Class

Liang §14.8 Key Point: "A Font describes font name, weight, and size."

```java
StackPane pane = new StackPane();
Circle circle = new Circle();
circle.setRadius(50);
circle.setStroke(Color.BLACK);
circle.setFill(new Color(0.5, 0.5, 0.5, 0.1));
Label label = new Label("JavaFX");
label.setFont(Font.font("Times New Roman", FontWeight.BOLD, FontPosture.ITALIC, 20));
pane.getChildren().addAll(circle, label);
```

A Font is defined by **name, weight, posture, and size**: `new Font("SansSerif", 16)` or `Font.font(name, weight, posture, size)`. Like Color, a Font object is **immutable**.

### The Image and ImageView Classes

Liang §14.9 Key Point: "The Image class represents a graphical image, and the ImageView class can be used to display an image."

```java
Image image = new Image("image/us.gif");          // file in folder
ImageView imageView = new ImageView(image);       // a node
ImageView iv2 = new ImageView(image);             // same Image, new view
iv2.setFitHeight(100); iv2.setFitWidth(100);
iv2.setRotate(90);
HBox pane = new HBox(10, imageView, iv2);
```

| Class         | Is it a Node?  | Can it be shared?       |
| ------------- | -------------- | ----------------------- |
| **Image**     | No (data only) | Yes, by many ImageViews |
| **ImageView** | Yes            | No — place it once      |

> [!WARNING] Be careful
>
> - `new Image("liveexample.pearsoncmg.com/...")` is wrong: a URL must include the protocol `http://`.
> - A file name is relative to the class directory: put the `image` folder next to the `.class` file.

### Find the Error: Scenes and Nodes

```java
// Code 1
Circle circle = new Circle(50);
Scene scene = new Scene(circle, 200, 200);
// Compile error: incompatible types: Circle cannot be converted to Parent
// Fix: new Scene(new Pane(circle), 200, 200)
```

```java
// Code 2
Button bt = new Button("OK");
HBox pane = new HBox();
pane.getChildren().addAll(bt, bt);
// Run-time error: IllegalArgumentException: Children: duplicate children added
// A node can be placed only once in a scene. Fix: create two buttons.
```

## Part 3 — Layout Panes and Shapes

### Layout Panes and Groups

Liang §14.10 Key Point: "JavaFX provides many types of panes for automatically laying out nodes in a desired location and size."

| Class          | Description (Liang Table 14.1)                                               |
| -------------- | ---------------------------------------------------------------------------- |
| **Pane**       | Base class for layout panes; has `getChildren()` returning the list of nodes |
| **StackPane**  | Places nodes on top of each other in the center of the pane                  |
| **FlowPane**   | Places nodes row-by-row horizontally or column-by-column vertically          |
| **GridPane**   | Places nodes in cells in a 2D grid                                           |
| **BorderPane** | Places nodes in top, right, bottom, left, and center regions                 |
| **HBox**       | Places nodes in a single row                                                 |
| **VBox**       | Places nodes in a single column                                              |

### FlowPane

```java
FlowPane pane = new FlowPane();
pane.setPadding(new Insets(11, 12, 13, 14));   // top, right, bottom, left
pane.setHgap(5); pane.setVgap(5);
TextField tfMi = new TextField();
tfMi.setPrefColumnCount(1);
pane.getChildren().addAll(new Label("First Name:"), new TextField(),
    new Label("MI:"), tfMi, new Label("Last Name:"), new TextField());
Scene scene = new Scene(pane, 200, 250);
```

With a wider window the nodes flow into one row. `Insets` = border (padding) in pixels; `hgap`/`vgap` = gaps between nodes.

### GridPane

Liang §14.10.2: "A GridPane arranges nodes in a grid (matrix) formation. The nodes are placed in the specified column and row indices."

```java
GridPane pane = new GridPane();
pane.setAlignment(Pos.CENTER);
pane.setHgap(5.5); pane.setVgap(5.5);
// add(node, columnIndex, rowIndex)
pane.add(new Label("First Name:"), 0, 0);
pane.add(new TextField(), 1, 0);
pane.add(new Label("MI:"), 0, 1);
pane.add(new TextField(), 1, 1);
pane.add(new Label("Last Name:"), 0, 2);
pane.add(new TextField(), 1, 2);
Button btAdd = new Button("Add Name");
pane.add(btAdd, 1, 3);
GridPane.setHalignment(btAdd, HPos.RIGHT);
```

Cell coordinates are `(column, row)`. `add(lbl, 2, 0)` is column 2, row 0.

> [!WARNING]
> `add(node, column, row)` — the **column comes first**; `pane.add(node, row, column)` is a common mistake.

### BorderPane

Liang §14.10.3: "A BorderPane can place nodes in five regions: top, bottom, left, right, and center."

```java
BorderPane pane = new BorderPane();
pane.setTop(new Label("Top: title / menu"));
pane.setLeft(new Button("Left"));
pane.setCenter(new Label("Center: main content"));
pane.setRight(new Button("Right"));
pane.setBottom(new Label("Bottom: status bar"));
Scene scene = new Scene(pane, 320, 160);
```

A region you do not set stays empty. Each region holds **one node** — usually another pane (HBox, VBox, …).

### HBox and VBox

Liang §14.10.4: "An HBox lays out its children in a single horizontal row. A VBox lays out its children in a single vertical column."

```java
HBox hBox = new HBox(15);          // 15-pixel gap
hBox.setPadding(new Insets(15, 15, 15, 15));
hBox.setStyle("-fx-background-color: gold");
hBox.getChildren().addAll(new Button("Computer Science"), new Button("Chemistry"));

VBox vBox = new VBox(10);          // 10-pixel gap
vBox.setPadding(new Insets(15, 5, 5, 5));
vBox.getChildren().addAll(new Label("Courses"), new Label("CSCI 1301"),
    new Label("CSCI 1302"), new Label("CSCI 2410"));

BorderPane pane = new BorderPane();
pane.setTop(hBox);                 // panes inside a pane
pane.setLeft(vBox);
```

FlowPane = many rows or columns; HBox/VBox = one row or one column.

### Which Layout Pane Would You Use?

| UI                                                   | Pane           |
| ---------------------------------------------------- | -------------- |
| Calculator keypad: 4 rows × 4 columns of buttons     | **GridPane**   |
| Toolbar of five buttons in one line                  | **HBox**       |
| Menu at top, content in middle, status bar at bottom | **BorderPane** |
| Label centered on top of a circle                    | **StackPane**  |
| List of settings, one below the other                | **VBox**       |
| Drawing shapes at exact (x, y) positions             | **Pane**       |

### Shapes

Liang §14.11: "The Shape class is the abstract base class that defines the common properties for all shapes." `Shape` subtypes: Text, Line, Rectangle, Circle, Ellipse, Arc, Polygon, Polyline.

| Property      | Meaning                        | Example                    |
| ------------- | ------------------------------ | -------------------------- |
| `fill`        | Color that fills the interior  | `c.setFill(Color.RED)`     |
| `stroke`      | Color used to draw the outline | `c.setStroke(Color.BLACK)` |
| `strokeWidth` | Width of the outline           | `c.setStrokeWidth(3)`      |

Every shape **is-a Shape and is-a Node**: it can be added to any pane and colored with the same methods (polymorphism). Shapes are **not resizable by panes**; you set their size yourself.

```java
Text text = new Text(20, 30, "Basic shapes");
text.setFont(new Font("Arial", 18));
Line line = new Line(20, 50, 280, 50);
line.setStroke(Color.GRAY); line.setStrokeWidth(2);
Rectangle r = new Rectangle(20, 70, 90, 60);
r.setFill(Color.LIGHTBLUE); r.setStroke(Color.NAVY);
Rectangle rr = new Rectangle(130, 70, 90, 60);
rr.setArcWidth(25); rr.setArcHeight(25);   // rounded corners
rr.setFill(Color.ORANGE);
Circle c = new Circle(65, 185, 35);
c.setFill(Color.RED);
Ellipse e = new Ellipse(190, 185, 60, 30);
e.setFill(Color.WHITE); e.setStroke(Color.GREEN); e.setStrokeWidth(3);
Pane pane = new Pane();
pane.getChildren().addAll(text, line, r, rr, c, e);
```

Coordinates: Rectangle `(x, y)` = **upper-left** corner; Circle and Ellipse `(centerX, centerY)` = center; Line = `(startX, startY)` to `(endX, endY)`. Window 300 × 240.

## Part 4 — Making the GUI Respond

### Basic UI Controls: Label, Button, TextField

| Control       | Liang's definition                                                          | Useful methods                                            |
| ------------- | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Label**     | "A label is a display area for a short text, a node, or both." (§16.2)      | `setText`, `getText`, `setFont`                           |
| **Button**    | "A button is a control that triggers an action event when clicked." (§16.3) | `setText`, `setOnAction`                                  |
| **TextField** | "A text field can be used to enter or display a string." (§16.6)            | `getText`, `setText`, `setPrefColumnCount`, `setEditable` |

Hierarchy: `Control -> Labeled -> Label, Button` and `Control -> TextInputControl -> TextField`. **Labeled** defines common properties for labels and buttons (text, font, graphic). A `Label` only shows; a `Button` and a `TextField` fire **ActionEvents**.

### Events, Event Sources, and Handlers

Liang §15.2: "An event can be defined as a signal to the program that something has happened." Events drive execution: **event-driven programming**.

Flow: user action -> **event source object** (e.g. `Button`) -> **event object** (e.g. `ActionEvent`) -> **handler** `handle(ActionEvent e)`.

| User action                       | Source object | Event type  | Register with                           |
| --------------------------------- | ------------- | ----------- | --------------------------------------- |
| Click a button                    | Button        | ActionEvent | `setOnAction(handler)`                  |
| Press Enter in a text field       | TextField     | ActionEvent | `setOnAction(handler)`                  |
| Mouse pressed / clicked / dragged | Node, Scene   | MouseEvent  | `setOnMousePressed / Clicked / Dragged` |
| Key pressed                       | Node, Scene   | KeyEvent    | `setOnKeyPressed(handler)`              |

A handler must (1) be an instance of `EventHandler<T extends Event>` and (2) be **registered** with the source, e.g. `btOK.setOnAction(handler)`.

### Handling an Event with a Handler Class

```java
HBox pane = new HBox(10);
pane.setAlignment(Pos.CENTER);
Button btOK = new Button("OK");
Button btCancel = new Button("Cancel");
OKHandlerClass handler1 = new OKHandlerClass();
btOK.setOnAction(handler1);
CancelHandlerClass handler2 = new CancelHandlerClass();
btCancel.setOnAction(handler2);
pane.getChildren().addAll(btOK, btCancel);

class OKHandlerClass implements EventHandler<ActionEvent> {
  @Override
  public void handle(ActionEvent e) {
    System.out.println("OK button clicked");
  }
}
// CancelHandlerClass is the same with "Cancel button clicked"
```

Console after 3 alternating clicks (OK, Cancel, OK):

```text
OK button clicked
Cancel button clicked
OK button clicked
```

`EventHandler<ActionEvent>` is an **interface** (Lecture 4); the handler class implements its one method, `handle`.

### Simplifying Event Handling with Lambda Expressions

Liang §15.6 Key Point: "Lambda expressions can be used to greatly simplify coding for event handling."

```java
// (a) Anonymous inner class
btEnlarge.setOnAction(new EventHandler<ActionEvent>() {
  @Override
  public void handle(ActionEvent e) {
    // code for processing event e
  }
});
// (b) Lambda expression
btEnlarge.setOnAction(e -> {
  // code for processing event e
});
```

A **lambda** is an anonymous class with concise syntax: `(parameters) -> expression` or `(parameters) -> { statements; }`. The compiler infers the interface (`EventHandler<ActionEvent>`) and the method (`handle` — its only method). From now on, handlers are written as lambdas: `bt.setOnAction(e -> label.setText("Hi"));`.

### Example: A Click Counter

```java
public class ClickCounter extends Application {
  private int count = 0;   // data field
  @Override
  public void start(Stage primaryStage) {
    Label lblCount = new Label("Clicks: 0");
    Button btClick = new Button("Click me");
    btClick.setOnAction(e -> {
      count++;
      lblCount.setText("Clicks: " + count);
    });
    VBox pane = new VBox(10, lblCount, btClick);
    pane.setAlignment(Pos.CENTER);
    primaryStage.setScene(new Scene(pane, 200, 120));
    primaryStage.show();
  }
}
// after 3 clicks the label shows: Clicks: 3
```

> [!WARNING]
> Declaring `int count = 0;` inside `start()` and writing `count++` in the lambda does **not** compile: local variables used in a lambda must be (effectively) `final`. Use a **data field**.

### Example: Reading a TextField

```java
TextField tfName = new TextField();
Button btGreet = new Button("Greet");
Label lblResult = new Label();
btGreet.setOnAction(e -> {
  String name = tfName.getText().trim();
  if (name.isEmpty())
    lblResult.setText("Please enter your name.");
  else
    lblResult.setText("Welcome to Java II, " + name + "!");
});
tfName.setOnAction(e -> btGreet.fire());   // Enter key

GridPane pane = new GridPane();
pane.setHgap(8); pane.setVgap(8);
pane.add(new Label("Name:"), 0, 0);
pane.add(tfName, 1, 0);
pane.add(btGreet, 2, 0);
pane.add(lblResult, 0, 1, 3, 1);   // span 3 columns
```

`getText()` reads the input; `setText()` shows the result. Pressing **Enter** in a `TextField` also fires an `ActionEvent`.

### Example: Control a Circle

```java
private Circle circle = new Circle(50);
public void start(Stage primaryStage) {
  circle.setStroke(Color.BLACK);
  circle.setFill(Color.WHITE);
  StackPane circlePane = new StackPane(circle);
  Button btEnlarge = new Button("Enlarge");
  Button btShrink = new Button("Shrink");
  HBox hBox = new HBox(10, btEnlarge, btShrink);
  hBox.setAlignment(Pos.CENTER);
  btEnlarge.setOnAction(e -> circle.setRadius(circle.getRadius() + 2));
  btShrink.setOnAction(e -> {
    if (circle.getRadius() > 2) circle.setRadius(circle.getRadius() - 2);
  });
  BorderPane borderPane = new BorderPane();
  borderPane.setCenter(circlePane);
  borderPane.setBottom(hBox);
  // ... set scene and show
}
```

The handler changes a property of a node; **JavaFX redraws the window automatically**. After 5 clicks on Enlarge, radius = 60.

### Mouse Events

Liang §15.8 Key Point: "A MouseEvent is fired whenever a mouse button is pressed, released, clicked, moved, or dragged on a node or a scene."

```java
Pane pane = new Pane();
Text text = new Text(20, 20, "Programming is fun");
pane.getChildren().add(text);
text.setOnMouseDragged(e -> {
  text.setX(e.getX());   // mouse location
  text.setY(e.getY());
});
```

| MouseEvent method  | Returns                          |
| ------------------ | -------------------------------- |
| `getX()`, `getY()` | Mouse location in the node       |
| `getButton()`      | `PRIMARY`, `SECONDARY`, `MIDDLE` |
| `getClickCount()`  | Number of clicks                 |

### Predict: Events

| Scenario                                                                          | Result                                   |
| --------------------------------------------------------------------------------- | ---------------------------------------- |
| ClickCounter: user clicks twice                                                   | `Clicks: 2`                              |
| ControlCircle: Enlarge, Enlarge, Enlarge, Shrink                                  | radius 54 (50 + 2 + 2 + 2 − 2)           |
| `OKHandlerClass h = new OKHandlerClass();` but `btOK.setOnAction(h)` is forgotten | Nothing happens — handler not registered |

## Common Mistakes to Avoid

| Mistake                                     | Correct                                               |
| ------------------------------------------- | ----------------------------------------------------- |
| Forgetting the JavaFX module (JDK 11+)      | `--module-path .../lib --add-modules javafx.controls` |
| Forgetting `primaryStage.show()`            | The window never appears                              |
| `new Scene(circle, 200, 200)`               | `new Scene(new Pane(circle), 200, 200)`               |
| Adding the same node twice                  | Create a new node for each place                      |
| Expecting (0, 0) at center / y upward       | (0, 0) is the upper-left corner; y grows downward     |
| `pane.add(node, row, column)` in a GridPane | `pane.add(node, column, row)`                         |
| Misspelled `-fx-` style                     | Silently ignored — check the spelling                 |
| Handler created but not registered          | `button.setOnAction(handler)`                         |
| `count++` on a local variable in a lambda   | Use a data field                                      |

## Exit Questions

1. What is the difference between a Stage, a Scene, and a Node? _(Remember)_
2. How does a StackPane lay out its nodes? How is a FlowPane different? _(Understand)_
3. Write code that shows a blue circle with radius 30 centered at (50, 50) in a 200 × 200 window. _(Apply)_
4. `bt.setOnAction(e -> lbl.setText("Hello, " + tf.getText()));` The user types Ali and clicks. What does the label show? _(Analyze)_
5. A login window needs a title at the top, two labeled text fields in the middle, and OK/Cancel at the bottom. Which panes would you combine? Justify. _(Evaluate)_

Answers: (1) Stage = window, Scene = content inside it, Node = visual element in the scene. (2) StackPane stacks nodes centered on top of each other; FlowPane flows nodes row-by-row or column-by-column and wraps. (3) `Circle c = new Circle(50, 50, 30); c.setFill(Color.BLUE); primaryStage.setScene(new Scene(new Pane(c), 200, 200)); primaryStage.show();` (4) `Hello, Ali`. (5) BorderPane with a Label at top, a GridPane (or VBox of Labels+TextFields) in center, and an HBox of OK/Cancel at bottom.

## Looking Ahead: From Shapes to Your Project

| Project operation         | What you learned                    | Example                          |
| ------------------------- | ----------------------------------- | -------------------------------- |
| Move a shape              | Position properties + mouse events  | `c.setCenterX(e.getX())`         |
| Recolor a shape           | `fill`/`stroke` properties, Color   | `c.setFill(Color.RED)`           |
| Resize a shape            | Size properties + button events     | `c.setRadius(c.getRadius() + 2)` |
| Many shapes in one window | A Pane as a canvas; `getChildren()` | `pane.getChildren().add(c)`      |

Every shape is an object with properties; an event handler changes those properties; JavaFX redraws the window. Practise: change `ControlCircle` so a third button recolors the circle.

## Reading

Liang, _Introduction to Java Programming and Data Structures_ (2022), 12th ed.: Chapter 14 (§14.1–14.11); Chapter 15 (§15.1–15.3, 15.6, 15.8); Chapter 16 (§16.2, 16.3, 16.6). Next: more UI controls and events.

## Summary

- JavaFX replaces AWT/Swing; set it up as a separate module on JDK 11+ (`--module-path`, `--add-modules javafx.controls`).
- A JavaFX app extends `Application`, overrides `start(Stage)`, and calls `Application.launch(args)`; the JVM calls the constructor, then `start`.
- Stage = window, Scene = content (one root Parent), Node = visual element; panes lay out nodes, shapes and controls are nodes, and a node can appear only once.
- Coordinates are pixels with (0, 0) upper-left and y downward; binding keeps target synchronized with source.
- Layout panes: StackPane, FlowPane, GridPane (column, row), BorderPane (five regions), HBox, VBox, Pane.
- Events flow source -> event -> handler; register with `setOnAction` / mouse methods; write handlers as lambdas and use fields for mutable state.

<RecallQuiz :questions="[
{ q: 'What is the correct order of execution for a JavaFX Application?', options: ['main, start, constructor', 'main, constructor, start', 'constructor, main, start', 'start, main, constructor'], answer: 1, why: 'main prints and calls Application.launch, which constructs the app object then invokes start.' },
{ q: 'Which node can be placed directly into a Scene according to the rules?', options: ['Circle shape', 'ImageView node', 'StackPane pane', 'Image data'], answer: 2, why: 'A Scene accepts a Control, Group, or Pane — not a Shape or ImageView.' },
{ q: 'In a 200x200 pane, where is the point (20, 180)?', options: ['Near top-right', 'Near bottom-left', 'Near bottom-right', 'Top edge'], answer: 1, why: '(0,0) is upper-left, x grows right and y grows downward, so small x and large y is bottom-left.' },
{ q: 'What does pane.add(new Button(&quot;OK&quot;), 1, 3) mean in a GridPane?', options: ['Row 1, column 3', 'Column 1, row 3', 'Span columns and rows', 'Invalid argument order given'], answer: 1, why: 'GridPane.add(node, columnIndex, rowIndex) takes the column first.' },
{ q: 'Why does count++ inside a lambda fail when count is declared in start()?', options: ['Lambdas cannot change fields', 'Local variables stay final', 'Buttons cannot use lambdas', 'count must be static'], answer: 1, why: 'A lambda captures local variables by value and they must be effectively final; use a data field instead.' }
]" />

_27 min read (source: 29 min)_
