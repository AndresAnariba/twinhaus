# Examples

Invented homes, in the same format as a real `house.json`. They are public: nothing in this
folder may come from a real home.

| Folder | What it is |
|---|---|
| [example-home](example-home/README.md) | An invented flat of 88 m2, built by the agents from a drawn floor plan and a style sheet. Its pictures are at the top of the root README |

For automated tests the pipeline uses a smaller house: `tools/make_test_house.py` writes a
two-room house in a few lines of code, and `tools/smoke_test.py` builds it.
