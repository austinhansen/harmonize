//! The end-of-game scoring rules. This is the only place they live: the page sends what is on
//! the table to `/api/score` and shows what comes back.

use serde::{Deserialize, Serialize};

/// A personal board has 23 spaces, so no count of anything on it can be higher.
const MAX_SPACES: u32 = 23;
const MAX_CARDS: usize = 40;
const MAX_CARD_POINTS: u32 = 99;
const MAX_SPIRIT_POINTS: u32 = 200;
const MAX_CUBES: u32 = 66;

#[derive(Debug, Clone, Copy, PartialEq, Deserialize)]
pub enum Side {
    /// Score the longest river.
    A,
    /// Score the islands that water separates.
    B,
}

#[derive(Debug, Deserialize)]
pub struct Game {
    pub side: Side,
    pub players: Vec<Player>,
}

/// What one player has on their board. Anything left out counts as zero.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct Player {
    /// How many trees of height 1, 2 and 3.
    pub trees: [u32; 3],
    /// How many mountains of height 1, 2 and 3, leaving out any with no mountain beside them.
    pub mountains: [u32; 3],
    /// Separate groups of two or more yellow tokens.
    pub fields: u32,
    /// Buildings with at least three different colours around them.
    pub buildings: u32,
    /// Tokens in the longest river (side A).
    pub river: u32,
    /// Islands (side B). There is always at least one.
    pub islands: u32,
    /// The highest uncovered number on each animal card.
    pub animals: Vec<u32>,
    pub spirit: u32,
    /// Animal cubes placed. Only needed to break a tie for first place. 0 counts as not entered
    /// yet: that's where a counter lands after a stray tap of + then −.
    pub cubes: Option<u32>,
}

#[derive(Debug, Serialize, PartialEq)]
pub struct Score {
    pub trees: u32,
    pub mountains: u32,
    pub fields: u32,
    pub buildings: u32,
    pub water: u32,
    pub animals: u32,
    pub spirit: u32,
    pub landscape: u32,
    pub total: u32,
    /// 1 for first place. Players who are level share a rank.
    pub rank: usize,
}

#[derive(Debug, Serialize)]
pub struct Results {
    pub scores: Vec<Score>,
    /// Players level on points for first place, as indexes. Empty when there is no tie.
    pub tied: Vec<usize>,
    /// Whether the tied players' cube counts are still needed to settle it.
    pub needs_cubes: bool,
}

fn by_height(counts: [u32; 3]) -> u32 {
    counts[0] + counts[1] * 3 + counts[2] * 7
}

fn river(length: u32) -> u32 {
    match length {
        0 | 1 => 0,
        2 => 2,
        3 => 5,
        4 => 8,
        5 => 11,
        6 => 15,
        n => 15 + (n - 6) * 4,
    }
}

impl Player {
    fn validate(&self) -> Result<(), String> {
        let spaces = [
            ("trees", self.trees.iter().max().copied().unwrap_or(0)),
            (
                "mountains",
                self.mountains.iter().max().copied().unwrap_or(0),
            ),
            ("fields", self.fields),
            ("buildings", self.buildings),
            ("river", self.river),
            ("islands", self.islands),
        ];
        for (name, count) in spaces {
            if count > MAX_SPACES {
                return Err(format!("{name} can't be more than {MAX_SPACES}"));
            }
        }
        if self.animals.len() > MAX_CARDS {
            return Err(format!("animals can't have more than {MAX_CARDS} cards"));
        }
        if self.animals.iter().any(|&p| p > MAX_CARD_POINTS) {
            return Err(format!(
                "an animal card can't be worth more than {MAX_CARD_POINTS}"
            ));
        }
        if self.spirit > MAX_SPIRIT_POINTS {
            return Err(format!("spirit can't be more than {MAX_SPIRIT_POINTS}"));
        }
        if self.cubes.is_some_and(|c| c > MAX_CUBES) {
            return Err(format!("cubes can't be more than {MAX_CUBES}"));
        }
        Ok(())
    }

    fn score(&self, side: Side) -> Score {
        let trees = by_height(self.trees);
        let mountains = by_height(self.mountains);
        let fields = self.fields * 5;
        let buildings = self.buildings * 5;
        let water = match side {
            Side::A => river(self.river),
            Side::B => self.islands.max(1) * 5,
        };
        let animals = self.animals.iter().sum();
        let landscape = trees + mountains + fields + buildings + water;
        Score {
            trees,
            mountains,
            fields,
            buildings,
            water,
            animals,
            spirit: self.spirit,
            landscape,
            total: landscape + animals + self.spirit,
            rank: 0,
        }
    }
}

pub fn score(game: &Game) -> Result<Results, String> {
    if !(2..=4).contains(&game.players.len()) {
        return Err("a game needs 2 to 4 players".into());
    }
    for (i, player) in game.players.iter().enumerate() {
        player
            .validate()
            .map_err(|e| format!("player {}: {e}", i + 1))?;
    }

    let mut scores: Vec<Score> = game.players.iter().map(|p| p.score(game.side)).collect();
    let best = scores.iter().map(|s| s.total).max().unwrap_or(0);
    let mut tied: Vec<usize> = (0..scores.len())
        .filter(|&i| scores[i].total == best)
        .collect();
    if tied.len() == 1 {
        tied.clear();
    }
    let entered = |i: usize| game.players[i].cubes.is_some_and(|c| c > 0);
    let needs_cubes = tied.iter().any(|&i| !entered(i));

    // Cubes only separate the players tied for first, and only once all of them are known.
    let keys: Vec<(u32, u32)> = (0..scores.len())
        .map(|i| {
            let counts = !needs_cubes && tied.contains(&i);
            (
                scores[i].total,
                if counts {
                    game.players[i].cubes.unwrap_or(0)
                } else {
                    0
                },
            )
        })
        .collect();
    for (i, score) in scores.iter_mut().enumerate() {
        score.rank = 1 + keys.iter().filter(|&&k| k > keys[i]).count();
    }
    Ok(Results {
        scores,
        tied,
        needs_cubes,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn game(side: Side, players: Vec<Player>) -> Game {
        Game { side, players }
    }

    fn animals(points: u32, cubes: Option<u32>) -> Player {
        Player {
            animals: vec![points],
            cubes,
            ..Default::default()
        }
    }

    fn ranks(r: &Results) -> Vec<usize> {
        r.scores.iter().map(|s| s.rank).collect()
    }

    #[test]
    fn river_lengths() {
        let points: Vec<u32> = (0..=8).map(river).collect();
        assert_eq!(points, [0, 0, 2, 5, 8, 11, 15, 19, 23]);
    }

    #[test]
    fn every_category_adds_up() {
        let p = Player {
            trees: [1, 1, 0],
            mountains: [3, 0, 1],
            fields: 2,
            buildings: 2,
            river: 7,
            islands: 4,
            animals: vec![5, 11, 0, 16],
            spirit: 14,
            cubes: None,
        };
        let r = score(&game(Side::A, vec![p, Player::default()])).unwrap();
        let s = &r.scores[0];
        assert_eq!(
            (s.trees, s.mountains, s.fields, s.buildings, s.water),
            (4, 10, 10, 10, 19)
        );
        assert_eq!(
            (s.landscape, s.animals, s.spirit, s.total),
            (53, 32, 14, 99)
        );
        assert_eq!(ranks(&r), [1, 2]);
        assert!(r.tied.is_empty() && !r.needs_cubes);
    }

    #[test]
    fn side_b_scores_islands_and_always_has_one() {
        let four = Player {
            islands: 4,
            river: 9,
            ..Default::default()
        };
        let r = score(&game(Side::B, vec![four, Player::default()])).unwrap();
        assert_eq!((r.scores[0].water, r.scores[1].water), (20, 5));
    }

    #[test]
    fn cubes_break_a_tie_for_first() {
        let r = score(&game(
            Side::A,
            vec![animals(9, None), animals(9, Some(4)), animals(3, None)],
        ))
        .unwrap();
        assert_eq!(
            (r.tied.as_slice(), r.needs_cubes),
            ([0, 1].as_slice(), true)
        );
        assert_eq!(ranks(&r), [1, 1, 3]);

        let r = score(&game(
            Side::A,
            vec![animals(9, Some(3)), animals(9, Some(4)), animals(3, None)],
        ))
        .unwrap();
        assert!(!r.needs_cubes);
        assert_eq!(ranks(&r), [2, 1, 3]);
    }

    #[test]
    fn level_on_cubes_too_shares_the_win() {
        let r = score(&game(
            Side::A,
            vec![animals(9, Some(4)), animals(9, Some(4))],
        ))
        .unwrap();
        assert_eq!(ranks(&r), [1, 1]);
        assert!(!r.needs_cubes);
    }

    #[test]
    fn no_winner_while_a_tied_player_is_at_zero_cubes() {
        let r = score(&game(
            Side::A,
            vec![animals(9, Some(4)), animals(9, Some(0))],
        ))
        .unwrap();
        assert!(r.needs_cubes);
        assert_eq!(ranks(&r), [1, 1]);

        let r = score(&game(
            Side::A,
            vec![animals(9, Some(0)), animals(9, Some(0))],
        ))
        .unwrap();
        assert!(r.needs_cubes);
    }

    #[test]
    fn rejects_impossible_games() {
        assert!(score(&game(Side::A, vec![Player::default()])).is_err());
        assert!(score(&game(Side::A, vec![Player::default(); 5])).is_err());
        let p = Player {
            river: 24,
            ..Default::default()
        };
        assert!(score(&game(Side::A, vec![p, Player::default()])).is_err());
    }
}
