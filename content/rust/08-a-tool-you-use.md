# A tool you use
% Build a command-line tool in Rust: args, files and tests
> Everything comes together in a program that counts the words in your files. Small enough to understand completely, and fast enough to be proud of.

## The plan
You give it one or more files. For each file it prints the number of words, and at the end the most used word. If a file cannot be read, it says so, and goes on with the next.

## The heart, without files
Begin with the part that only thinks. It gets a text and gives back an answer. No files, no screen.

```rust
use std::collections::HashMap;

fn count(text: &str) -> HashMap<String, usize> {
    let mut words = HashMap::new();
    for word in text.split_whitespace() {
        let word = word.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase();
        if !word.is_empty() {
            *words.entry(word).or_insert(0) += 1;
        }
    }
    words
}
```

We borrow the text, because we only read. For each word, we remove the punctuation at the edges and make it small. Then the line with entry. It says: go to the place of this word, put a zero there if it is new, and add one. The star says that we change the number itself, and not the reference to it.

## Test it right there
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_words_without_punctuation() {
        let words = count("The bike, the road!");
        assert_eq!(words["the"], 2);
        assert_eq!(words.len(), 3);
    }
}
```

The test lives in the same file, and is left out of the finished program. You run it with cargo test. Because the heart knows nothing about files, the test needs no files either.

## The outside
```rust
fn main() {
    let mut failed = false;
    for path in std::env::args().skip(1) {
        match std::fs::read_to_string(&path) {
            Ok(text) => {
                let words = count(&text);
                let total: usize = words.values().sum();
                let top = words.iter().max_by_key(|(_, n)| **n);
                println!("{path}: {total} words, most used: {top:?}");
            }
            Err(reason) => {
                eprintln!("{path}: {reason}");
                failed = true;
            }
        }
    }
    if failed { std::process::exit(1); }
}
```

The first argument is the name of the program itself, so we skip it. A file that cannot be read is no reason to stop, so here we use match and not the question mark. The message goes to the channel for errors. And at the end we tell the system that something went wrong, so that another script can notice.

## Make it fast
```bash
cargo build --release
./target/release/words book.txt
```

Without that word release, Rust builds quickly and the program runs slowly. With it, that is the other way round. The difference is often more than ten times. If somebody says that their Rust program is slow, this is the first question to ask.

## Before you share it
Two commands belong to every project. Cargo fmt lays out your code as everybody does. Cargo clippy is an experienced colleague who looks over your shoulder. It says: this can be simpler, and shows how. You learn more from it than from most books.

## Look back
**Q.** Why does the function count borrow the text, and not take it?

It only reads. The caller may still need the text. Borrowing asks for no more than necessary.

**Q.** Why are reading the file and counting separate?

Then you can test the counting without files, and use it again elsewhere, for instance in a web server.

**Q.** What makes Rust different from what you knew?

One owner, many readers or one writer, and no hidden nothing. The rest is a normal language. If you can explain those three, you know the core.

```quiz
? Your Rust program is slow. What do you check first?
+ Whether it was built with release
- Whether the computer is new
- Whether there are too many comments
! Without it, the compiler hardly optimises.
? One of five files cannot be read. What does this tool do?
+ It reports it and goes on
- It stops at once
- It says nothing
! At the end it does tell the system that something failed.
? What is clippy?
+ A tool that suggests improvements
- A package for files
- A text editor
! It explains why something can be simpler.
```
